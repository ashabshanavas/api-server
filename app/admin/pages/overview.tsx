'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  getListData,
  getProductData,
  getUserData,
  ListAnalytics,
  ProdCard,
  UserAnalytics,
} from '../services/overview';
import { getStoreAnalytics, StoreAnalytics } from '../services/stores';
import { getLiveStatus, LiveStatus } from '../services/livestatus';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  Loader2,
  Plus,
  Store,
  ClipboardList,
  Package,
  Users,
  TrendingUp,
  Layers,
  Megaphone,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

/** Where the quick actions and "view" buttons send the admin. Wire these to your own navigation. */
export type OverviewTarget = 'new-shout' | 'manage-shouts' | 'flyers' | 'products' | 'stores';

const TZ = 'Asia/Qatar';

const fmt = (n: number | undefined | null) => (n ?? 0).toLocaleString();

/** Today as "YYYY-MM-DD" on the Qatar clock, to compare with flyer expiry days. */
const todayInQatar = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());

const addDays = (day: string, n: number) => {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
};

/** "2026-10-19" -> "today" / "tomorrow" / "Wed, 21 Oct" */
function dayLabel(expiry: string): string {
  const today = todayInQatar();
  if (expiry === today) return 'today';
  if (expiry === addDays(today, 1)) return 'tomorrow';
  return new Date(`${expiry}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
}

/** "Dream_Home_Vibe_2026-10-19" -> "Dream Home Vibe" */
const prettyOffer = (offer: string) => offer.replace(/_\d{4}-\d{2}-\d{2}$/, '').replace(/_/g, ' ');

interface Sources {
  lists: ListAnalytics | null;
  stores: StoreAnalytics | null;
  products: ProdCard | null;
  users: UserAnalytics | null;
  live: LiveStatus | null;
}

const EMPTY: Sources = { lists: null, stores: null, products: null, users: null, live: null };

function Stat({
  label,
  value,
  tone = 'default',
}: {
  label: string;
  value: ReactNode;
  tone?: 'default' | 'good' | 'warn' | 'info';
}) {
  const color =
    tone === 'good' ? 'text-emerald-600' : tone === 'warn' ? 'text-amber-600' : tone === 'info' ? 'text-sky-600' : 'text-foreground';
  return (
    <div>
      <span className="text-muted-foreground block text-[10px] uppercase font-medium">{label}</span>
      <span className={`font-semibold ${color}`}>{value}</span>
    </div>
  );
}

export default function Overview({ onNavigate }: { onNavigate?: (target: OverviewTarget) => void }) {
  const [data, setData] = useState<Sources>(EMPTY);
  const [failed, setFailed] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadedOnce, setLoadedOnce] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  // Each source loads on its own, so one failing does not blank the whole dashboard
  const loadData = useCallback(async () => {
    setLoading(true);
    const names = ['Lists', 'Stores', 'Products', 'Users', 'Live status'];
    const results = await Promise.allSettled([
      getListData(),
      getStoreAnalytics(),
      getProductData(),
      getUserData(),
      getLiveStatus(),
    ]);

    const failedNames: string[] = [];
    const pick = <T,>(index: number): T | null => {
      const result = results[index];
      if (result.status === 'fulfilled') return result.value as T;
      console.error(`Failed to load ${names[index]}:`, result.reason);
      failedNames.push(names[index]);
      return null;
    };

    setData({
      lists: pick<ListAnalytics>(0),
      stores: pick<StoreAnalytics>(1),
      products: pick<ProdCard>(2),
      users: pick<UserAnalytics>(3),
      live: pick<LiveStatus>(4),
    });
    setFailed(failedNames);
    setUpdatedAt(new Date());
    setLoadedOnce(true);
    setLoading(false);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData();
  }, [loadData]);

  if (!loadedOnce) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (failed.length === 5) {
    return (
      <div className="space-y-3">
        <div className="p-4 rounded-md bg-destructive/10 text-destructive text-sm font-medium">
          Failed to load the overview. Check your connection and try again.
        </div>
        <Button variant="outline" size="sm" onClick={loadData} className="gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </Button>
      </div>
    );
  }

  const { lists, stores, products, users, live } = data;
  const isPositiveGrowth = (stores?.percentageChange24h || 0) >= 0;

  // Things that need a person to look at them
  const attention: { key: string; node: ReactNode }[] = [];
  if (live && live.flyers.awaiting_products_count > 0) {
    attention.push({
      key: 'awaiting-products',
      node: (
        <div className="space-y-2">
          <p>
            <span className="font-medium">
              {fmt(live.flyers.awaiting_products_count)} {live.flyers.awaiting_products_count === 1 ? 'flyer has' : 'flyers have'} detections but no products.
            </span>{' '}
            <span className="text-muted-foreground">
              The items were detected on the pages, but no products were created from them, so shoppers see nothing for these flyers.
            </span>
          </p>
          <ul className="divide-y rounded-md border text-xs">
            {live.flyers.awaiting_products.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2">
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-medium text-foreground">{f.shop}</span>
                  <span className="text-muted-foreground"> · {prettyOffer(f.offer)}</span>
                </span>
                <span className="flex flex-shrink-0 items-center gap-3 text-muted-foreground">
                  <span>
                    {fmt(f.detections)} detections · {fmt(f.pages)}
                    {f.total_pages ? ` of ${fmt(f.total_pages)}` : ''} {f.pages === 1 && !f.total_pages ? 'page' : 'pages'}
                  </span>
                  <span className="w-16 text-right font-medium text-foreground">{f.expiry ? dayLabel(f.expiry) : 'no expiry'}</span>
                </span>
              </li>
            ))}
          </ul>
          {live.flyers.awaiting_products_count > live.flyers.awaiting_products.length && (
            <p className="text-xs text-muted-foreground">
              and {fmt(live.flyers.awaiting_products_count - live.flyers.awaiting_products.length)} more
            </p>
          )}
        </div>
      ),
    });
  }
  if (live && live.flyers.expiring_count > 0) {
    attention.push({
      key: 'expiring',
      node: (
        <div className="space-y-2">
          <p>
            <span className="font-medium">{fmt(live.flyers.expiring_count)} live flyers</span> stop showing within 2 days.
          </p>
          <ul className="divide-y rounded-md border text-xs">
            {live.flyers.expiring.map((f) => (
              <li key={f.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2">
                <span className="min-w-0 flex-1 truncate">
                  <span className="font-medium text-foreground">{f.shop}</span>
                  <span className="text-muted-foreground"> · {prettyOffer(f.offer)}</span>
                </span>
                <span className="flex flex-shrink-0 items-center gap-2">
                  {f.products === 0 ? (
                    <Badge variant="outline" className="border-amber-500/30 bg-amber-50 text-amber-700 text-[10px]">
                      no products yet
                    </Badge>
                  ) : (
                    <span className="text-muted-foreground">{fmt(f.products)} products</span>
                  )}
                  <span className="w-16 text-right font-medium text-foreground">{dayLabel(f.expiry)}</span>
                </span>
              </li>
            ))}
          </ul>
          {live.flyers.expiring_count > live.flyers.expiring.length && (
            <p className="text-xs text-muted-foreground">
              and {fmt(live.flyers.expiring_count - live.flyers.expiring.length)} more
            </p>
          )}
        </div>
      ),
    });
  }
  if (live && live.stores.off.length > 0) {
    attention.push({
      key: 'stores-off',
      node: (
        <p>
          <span className="font-medium">
            {live.stores.off.length} {live.stores.off.length === 1 ? 'store is' : 'stores are'} switched off
          </span>
          , so their flyers, products and shouts are hidden:{' '}
          <span className="text-muted-foreground">{live.stores.off.map((s) => s.brand).join(', ')}</span>.
        </p>
      ),
    });
  }
  if (live && (live.flyers.hidden > 0 || live.products.hidden > 0)) {
    const parts = [
      live.flyers.hidden > 0 ? `${fmt(live.flyers.hidden)} flyers` : null,
      live.products.hidden > 0 ? `${fmt(live.products.hidden)} products` : null,
    ].filter(Boolean);
    attention.push({
      key: 'hidden',
      node: (
        <p>
          <span className="font-medium">{parts.join(' and ')}</span> are switched off by you and not shown to shoppers.
        </p>
      ),
    });
  }
  if (live && (live.flyers.added_24h === 0 || live.products.added_24h === 0)) {
    const what =
      live.flyers.added_24h === 0 && live.products.added_24h === 0 ? 'flyers or products' : live.flyers.added_24h === 0 ? 'flyers' : 'products';
    attention.push({
      key: 'import',
      node: (
        <p>
          <span className="font-medium">No new {what}</span> in the last 24 hours. Check that the import is running.
        </p>
      ),
    });
  }

  return (
    <div className={`space-y-6 transition-opacity ${loading ? 'opacity-70' : ''}`}>
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overview Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            What is happening in the app right now.
            {updatedAt && ` Updated ${updatedAt.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadData} disabled={loading} className="gap-1.5">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          {onNavigate && (
            <Button size="sm" onClick={() => onNavigate('new-shout')} className="gap-1.5">
              <Plus className="h-3.5 w-3.5" /> New shout
            </Button>
          )}
        </div>
      </div>

      {/* Some sources failed: say so, keep the rest */}
      {failed.length > 0 && (
        <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <span>
            Could not load: {failed.join(', ')}. The rest of the dashboard is still up to date.{' '}
            <button type="button" onClick={loadData} className="font-medium underline underline-offset-2">
              Try again
            </button>
          </span>
        </div>
      )}

      {/* KPI Analytical Cards (5-Column Grid) */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {/* Card 1: Lists Summary */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lists Summary</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-2xl font-bold">{lists ? fmt(lists.listCount) : '—'}</div>
              <p className="text-xs text-muted-foreground">Total saved user lists</p>
            </div>
            <div className="pt-2 border-t flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Created Today (24h):</span>
              <span className="font-semibold text-emerald-600">{lists ? `+${fmt(lists.listsToday)}` : '—'}</span>
            </div>
          </CardContent>
        </Card>

        {/* Card 2: Store Metrics Consolidated */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Store Metrics</CardTitle>
            <Store className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold">{stores ? fmt(stores.totalStores) : '—'}</span>
                {stores && (
                  <span
                    className={`flex items-center text-xs font-medium ${isPositiveGrowth ? 'text-emerald-600' : 'text-rose-600'}`}
                  >
                    <TrendingUp className="mr-1 h-3 w-3 inline" />
                    {isPositiveGrowth ? `+${stores.percentageChange24h}%` : `${stores.percentageChange24h}%`}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">Total registered stores</p>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t text-center text-xs">
              <Stat label="New 24h" value={stores ? `+${stores.newStores24h}` : '—'} />
              <Stat label="Active" value={stores ? stores.activeStores : '—'} tone="good" />
              <Stat label="Inactive" value={stores ? stores.inactiveStores : '—'} tone="warn" />
            </div>
          </CardContent>
        </Card>

        {/* Card 3: Products Summary */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Products Summary</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-2xl font-bold">{products ? fmt(products.monthlyProdCount) : '—'}</div>
              <p className="text-xs text-muted-foreground">Added this month</p>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t text-center text-xs">
              <Stat label="New 24h" value={products ? `+${fmt(products.addedProdCount)}` : '—'} />
              <Stat label="In date" value={products ? fmt(products.activeProdCount) : '—'} />
              <Stat label="Live" value={live ? fmt(live.products.live) : '—'} tone="good" />
            </div>
            <p className="text-[11px] text-muted-foreground">Live = in date and switched on.</p>
          </CardContent>
        </Card>

        {/* Card 4: Flyers */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Flyers</CardTitle>
            <Layers className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-2xl font-bold">{live ? fmt(live.flyers.live) : '—'}</div>
              <p className="text-xs text-muted-foreground">
                Live now{live ? ` · ${fmt(live.flyers.total)} in total` : ''}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t text-center text-xs">
              <Stat label="New 24h" value={live ? `+${fmt(live.flyers.added_24h)}` : '—'} />
              <Stat
                label="Ending in 2d"
                value={live ? fmt(live.flyers.expiring_count) : '—'}
                tone={live && live.flyers.expiring_count > 0 ? 'warn' : 'default'}
              />
            </div>
          </CardContent>
        </Card>

        {/* Card 5: User Metrics */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">User Metrics</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-2xl font-bold">{users ? fmt(users.totalUsers) : '—'}</div>
              <p className="text-xs text-muted-foreground">Total registered profiles</p>
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t text-center text-xs">
              <Stat label="New 24h" value={users ? `+${users.usersToday}` : '—'} />
              <Stat label="Active 7d" value={live ? fmt(live.users.active_7d) : '—'} tone="info" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Needs attention + Shouts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between space-y-0">
            <div>
              <CardTitle>Needs attention</CardTitle>
              <CardDescription>Things to check today.</CardDescription>
            </div>
            {onNavigate && attention.length > 0 && (
              <Button variant="outline" size="sm" onClick={() => onNavigate('flyers')}>
                Open flyers
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {!live ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Live status is unavailable right now.</p>
            ) : attention.length === 0 ? (
              <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Nothing needs attention right now.
              </div>
            ) : (
              <ul className="space-y-4 text-sm">
                {attention.map((item) => (
                  <li key={item.key} className="flex gap-2">
                    <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-amber-500" />
                    <div className="min-w-0 flex-1">{item.node}</div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Shouts</CardTitle>
            <Megaphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <div className="text-2xl font-bold">{live ? fmt(live.shouts.showing_now) : '—'}</div>
              <p className="text-xs text-muted-foreground">Showing in the app now</p>
            </div>
            <dl className="space-y-1.5 border-t pt-3 text-sm">
              {[
                ['Scheduled', live?.shouts.scheduled],
                ['Ending within 24h', live?.shouts.ending_24h],
                ['Drafts', live?.shouts.drafts],
                ['Total', live?.shouts.total],
              ].map(([label, value]) => (
                <div key={label as string} className="flex items-center justify-between">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="font-medium tabular-nums">{live ? fmt(value as number) : '—'}</dd>
                </div>
              ))}
            </dl>
            {onNavigate && (
              <div className="flex gap-2 pt-1">
                <Button size="sm" className="flex-1" onClick={() => onNavigate('new-shout')}>
                  New shout
                </Button>
                <Button size="sm" variant="outline" className="flex-1" onClick={() => onNavigate('manage-shouts')}>
                  Manage
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Stores Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Stores</CardTitle>
          <CardDescription>Latest store brands registered in your system.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Store Brand</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!stores?.recentStores || stores.recentStores.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                    {stores ? 'No recent store activity found.' : 'Store data is unavailable right now.'}
                  </TableCell>
                </TableRow>
              ) : (
                stores.recentStores.map((store) => (
                  <TableRow key={store.id}>
                    <TableCell className="font-medium">{store.brand || `Store #${store.id}`}</TableCell>
                    <TableCell>
                      {store.active ? (
                        <Badge variant="outline" className="border-emerald-500/30 bg-emerald-50 text-emerald-700">
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-slate-100 text-slate-600">
                          Inactive
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(store.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}