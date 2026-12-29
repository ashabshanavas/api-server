'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  Users,
  Activity,
  ListChecks,
  BellRing,
  Package,
  Layers,
  Crown,
  Megaphone,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Loader2,
  Clock,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

import {
  getAnalytics,
  percentChange,
  ANALYTICS_RANGES,
  AnalyticsData,
  AnalyticsRange,
  DayPoint,
} from '../services/analytics/analytics';

const TZ = 'Asia/Qatar';

const fmtNum = (n: number) => n.toLocaleString();

/** "2026-10-19" -> "19 Oct" */
const fmtDay = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

/** "2026-10-19" -> "Mon, 19 Oct" */
const fmtDayLong = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

const fmtDuration = (seconds: number | null) => {
  if (seconds === null) return '—';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { timeZone: TZ, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

const sum = (points: DayPoint[]) => points.reduce((total, p) => total + p.n, 0);

/** Up or down compared with the previous period of the same length. */
function Delta({ current, previous }: { current: number; previous: number }) {
  const change = percentChange(current, previous);
  if (change === null) {
    return <span className="text-xs text-muted-foreground">{current > 0 ? 'new this period' : 'no change'}</span>;
  }
  const up = change >= 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${up ? 'text-emerald-600' : 'text-rose-600'}`}>
      <Icon className="h-3 w-3" />
      {up ? '+' : ''}
      {change}% <span className="font-normal text-muted-foreground">vs previous</span>
    </span>
  );
}

function Kpi({
  icon,
  label,
  value,
  children,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  children?: ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{label}</CardTitle>
        <span className="text-muted-foreground">{icon}</span>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tabular-nums">{value}</div>
        {children && <div className="pt-1 text-xs text-muted-foreground">{children}</div>}
      </CardContent>
    </Card>
  );
}

/**
 * A small bar chart, one bar per day. Move the pointer (or a finger) anywhere along the chart and
 * a tooltip shows that day's date and count. With the keyboard, focus the chart and use the
 * left and right arrow keys.
 */
function BarChart({
  title,
  points,
  description,
  unit,
}: {
  title: string;
  points: DayPoint[];
  description: string;
  unit: [singular: string, plural: string];
}) {
  const [hover, setHover] = useState<number | null>(null);
  const total = sum(points);
  const peak = Math.max(0, ...points.map((p) => p.n));
  const first = points[0]?.d;
  const last = points[points.length - 1]?.d;

  // Which day is under the pointer. Works on the whole column, not just the (thin) bar.
  const indexAt = (clientX: number, el: HTMLElement): number | null => {
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || points.length === 0) return null;
    const ratio = (clientX - rect.left) / rect.width;
    return Math.min(points.length - 1, Math.max(0, Math.floor(ratio * points.length)));
  };

  const active = hover !== null ? points[hover] : null;
  // Keep the tooltip inside the card near the left and right edges
  const leftPct = hover !== null ? Math.min(86, Math.max(14, ((hover + 0.5) / points.length) * 100)) : 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-baseline justify-between gap-2">
          <CardTitle className="text-sm font-medium">{title}</CardTitle>
          <span className="text-lg font-semibold tabular-nums">{fmtNum(total)}</span>
        </div>
        <CardDescription className="text-xs">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {total === 0 ? (
          <div className="flex h-36 items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground">
            Nothing recorded in this period
          </div>
        ) : (
          <>
            {/* Tooltip row: shows the hovered day, or a hint */}
            <div className="relative h-9" aria-live="polite">
              {active ? (
                <div
                  className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border bg-popover px-2.5 py-1 text-xs text-popover-foreground shadow-md"
                  style={{ left: `${leftPct}%` }}
                >
                  <span className="font-medium">{fmtDayLong(active.d)}</span>
                  <span className="ml-2 font-semibold tabular-nums">
                    {fmtNum(active.n)} {active.n === 1 ? unit[0] : unit[1]}
                  </span>
                </div>
              ) : (
                <p className="pt-1.5 text-[11px] text-muted-foreground">Hover over the chart to see each day</p>
              )}
            </div>

            <div
              className="flex h-28 cursor-crosshair items-end gap-[2px] rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              role="group"
              tabIndex={0}
              aria-label={`${title}: ${fmtNum(total)} in total, busiest day ${fmtNum(peak)}. Use the left and right arrow keys to read each day.`}
              onMouseMove={(e) => setHover(indexAt(e.clientX, e.currentTarget))}
              onMouseLeave={() => setHover(null)}
              onTouchStart={(e) => setHover(indexAt(e.touches[0].clientX, e.currentTarget))}
              onTouchMove={(e) => setHover(indexAt(e.touches[0].clientX, e.currentTarget))}
              onFocus={() => setHover((h) => h ?? points.length - 1)}
              onBlur={() => setHover(null)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  setHover((h) => Math.max(0, (h ?? points.length) - 1));
                } else if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  setHover((h) => Math.min(points.length - 1, (h ?? -1) + 1));
                } else if (e.key === 'Escape') {
                  setHover(null);
                }
              }}
            >
              {points.map((p, i) => (
                <div
                  key={p.d}
                  className={`flex h-full min-w-[2px] flex-1 items-end rounded-sm ${hover === i ? 'bg-muted' : ''}`}
                >
                  <div
                    className={`w-full rounded-t-sm transition-colors ${
                      p.n > 0 ? (hover === i ? 'bg-primary' : 'bg-primary/60') : 'bg-muted-foreground/20'
                    }`}
                    style={{ height: p.n > 0 ? `${Math.max(6, (p.n / peak) * 100)}%` : '2px' }}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between pt-1.5 text-[11px] text-muted-foreground">
              <span>{first ? fmtDay(first) : ''}</span>
              <span>busiest day: {fmtNum(peak)}</span>
              <span>{last ? fmtDay(last) : ''}</span>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

/** Ranked horizontal bars: a label, a bar and a count per row. */
function RankList({
  title,
  description,
  items,
  empty,
}: {
  title: string;
  description?: string;
  items: { label: string; n: number }[];
  empty: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.n));
  const total = items.reduce((t, i) => t + i.n, 0);
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {description && <CardDescription className="text-xs">{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="py-6 text-center text-xs text-muted-foreground">{empty}</p>
        ) : (
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item.label} className="space-y-1">
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="truncate font-medium text-foreground">{item.label}</span>
                  <span className="flex-shrink-0 text-xs tabular-nums text-muted-foreground">
                    {fmtNum(item.n)} · {total > 0 ? Math.round((item.n / total) * 100) : 0}%
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary/70" style={{ width: `${(item.n / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

/** Things in the data that look wrong or unfinished. Worked out from the numbers, not stored. */
function getNotes(data: AnalyticsData): string[] {
  const notes: string[] = [];
  const { engagement: e, sessions: s, catalog: c, shouts } = data;

  if (e.push_tokens_active === 0) {
    notes.push('No devices are registered for push notifications, so price-drop alerts cannot reach anyone.');
  }
  if (e.triggers_total > 0 && e.notifications_sent === 0) {
    notes.push(`${fmtNum(e.triggers_total)} price alerts have triggered, but none are marked as sent.`);
  }
  if (!s.last_session_at || Date.now() - Date.parse(s.last_session_at) > 7 * 86_400_000) {
    notes.push(
      s.last_session_at
        ? `Session tracking has recorded nothing since ${fmtDateTime(s.last_session_at)}, so traffic figures are incomplete.`
        : 'No sessions have ever been recorded, so traffic figures are empty.'
    );
  }
  if (shouts.total > 0 && shouts.views === 0 && shouts.clicks === 0) {
    notes.push('Shout views and clicks are all zero. The app is not recording them yet (it needs to call increment_shout_stat).');
  }
  if (c.products_24h === 0 || c.flyers_24h === 0) {
    notes.push(
      `No new ${c.products_24h === 0 && c.flyers_24h === 0 ? 'products or flyers' : c.products_24h === 0 ? 'products' : 'flyers'} in the last 24 hours. Check the import.`
    );
  }
  if (c.stores_active < c.stores_total) {
    notes.push(`${c.stores_total - c.stores_active} of ${c.stores_total} stores are switched off, so their flyers and products are hidden.`);
  }
  return notes;
}

export function AnalyticsView() {
  const [days, setDays] = useState<AnalyticsRange>(30);
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (range: AnalyticsRange) => {
    setLoading(true);
    try {
      setError(null);
      setData(await getAnalytics(range));
    } catch (err: unknown) {
      console.error('Failed to load analytics:', err);
      setError(err instanceof Error ? err.message : 'Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(days);
  }, [days, load]);

  const notes = useMemo(() => (data ? getNotes(data) : []), [data]);

  if (loading && !data) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="space-y-3">
        <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-4 text-sm font-medium text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <p>{error}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => load(days)} className="gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </Button>
      </div>
    );
  }

  if (!data) return null;
  const { users, engagement, sessions, catalog, shouts } = data;
  const ctr = shouts.views > 0 ? ((shouts.clicks / shouts.views) * 100).toFixed(1) : null;
  const periodLabel = `last ${data.days} days`;

  return (
    <div className={`space-y-8 transition-opacity ${loading ? 'opacity-60' : ''}`}>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-sm text-muted-foreground">
            View performance metrics and traffic. Days follow Qatar time. Updated {fmtDateTime(data.generated_at)}.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-md border p-0.5" role="group" aria-label="Time range">
            {ANALYTICS_RANGES.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setDays(r)}
                aria-pressed={days === r}
                className={`rounded px-3 py-1 text-sm font-medium transition-colors ${
                  days === r ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {r} days
              </button>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={() => load(days)} disabled={loading} className="gap-1.5">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" /> {error}
        </div>
      )}

      {/* Needs attention */}
      {notes.length > 0 && (
        <Card className="border-amber-500/40 bg-amber-50/50 dark:bg-amber-950/20">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-amber-800 dark:text-amber-300">
              <AlertCircle className="h-4 w-4" /> Needs attention
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-1.5 text-sm text-foreground">
              {notes.map((note) => (
                <li key={note} className="flex gap-2">
                  <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-amber-500" />
                  {note}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Key numbers */}
      <section aria-label="Key numbers" className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={<Users className="h-4 w-4" />} label="Total users" value={fmtNum(users.total)}>
          <p className="text-foreground">
            +{fmtNum(users.signups)} <span className="text-muted-foreground">in the {periodLabel}</span>
          </p>
          <Delta current={users.signups} previous={users.signups_prev} />
        </Kpi>
        <Kpi icon={<Activity className="h-4 w-4" />} label="Active users (7 days)" value={fmtNum(users.active_7d)}>
          {users.total > 0 ? Math.round((users.active_7d / users.total) * 100) : 0}% of all users · {fmtNum(users.active_30d)} in 30 days
        </Kpi>
        <Kpi icon={<ListChecks className="h-4 w-4" />} label="New shopping lists" value={fmtNum(engagement.lists)}>
          <p>{fmtNum(engagement.lists_total)} lists in total</p>
          <Delta current={engagement.lists} previous={engagement.lists_prev} />
        </Kpi>
        <Kpi icon={<BellRing className="h-4 w-4" />} label="Price alerts triggered" value={fmtNum(engagement.triggers)}>
          <p>{fmtNum(engagement.alerts_active)} alerts watching now</p>
          <Delta current={engagement.triggers} previous={engagement.triggers_prev} />
        </Kpi>
        <Kpi icon={<Package className="h-4 w-4" />} label="Live products" value={fmtNum(catalog.products_live)}>
          of {fmtNum(catalog.products_total)} in the database · +{fmtNum(catalog.products_added)} added
        </Kpi>
        <Kpi icon={<Layers className="h-4 w-4" />} label="Live flyers" value={fmtNum(catalog.flyers_live)}>
          of {fmtNum(catalog.flyers_total)} · {catalog.stores_active}/{catalog.stores_total} stores on
        </Kpi>
        <Kpi icon={<Crown className="h-4 w-4" />} label="Premium users" value={fmtNum(users.premium)}>
          {users.profiles > 0 ? ((users.premium / users.profiles) * 100).toFixed(1) : '0'}% of {fmtNum(users.profiles)} profiles
        </Kpi>
        <Kpi icon={<Megaphone className="h-4 w-4" />} label="Shouts showing now" value={fmtNum(shouts.showing_now)}>
          {fmtNum(shouts.total)} shouts · {fmtNum(shouts.views)} views
          {ctr !== null ? ` · ${ctr}% clicked` : ''}
        </Kpi>
      </section>

      {/* Audience and engagement */}
      <section aria-label="Audience and engagement" className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">Audience and engagement</h2>
        <div className="grid gap-4 lg:grid-cols-3">
          <BarChart title="New users" unit={['new user', 'new users']} points={users.signups_by_day} description={`Sign-ups per day, ${periodLabel}`} />
          <BarChart title="New shopping lists" unit={['list', 'lists']} points={engagement.lists_by_day} description={`Lists created per day, ${periodLabel}`} />
          <BarChart title="Price alerts triggered" unit={['alert', 'alerts']} points={engagement.triggers_by_day} description={`Alerts that fired per day, ${periodLabel}`} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <RankList
            title="Most watched categories"
            description="What shoppers set price alerts on, all time"
            items={engagement.top_alert_categories.map((c) => ({ label: c.category, n: c.n }))}
            empty="No price alerts yet."
          />
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Notifications</CardTitle>
              <CardDescription className="text-xs">Can alerts reach shoppers?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <dl className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-md border p-2">
                  <dt className="text-[11px] text-muted-foreground">Devices</dt>
                  <dd className="text-lg font-semibold tabular-nums">{fmtNum(engagement.push_tokens_active)}</dd>
                </div>
                <div className="rounded-md border p-2">
                  <dt className="text-[11px] text-muted-foreground">Triggered</dt>
                  <dd className="text-lg font-semibold tabular-nums">{fmtNum(engagement.triggers_total)}</dd>
                </div>
                <div className="rounded-md border p-2">
                  <dt className="text-[11px] text-muted-foreground">Sent</dt>
                  <dd className="text-lg font-semibold tabular-nums">{fmtNum(engagement.notifications_sent)}</dd>
                </div>
              </dl>
              {engagement.push_by_device.length > 0 ? (
                <p className="text-xs text-muted-foreground">
                  {engagement.push_by_device.map((d) => `${d.device}: ${fmtNum(d.n)}`).join(' · ')}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">No registered devices yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Traffic */}
      <section aria-label="Traffic" className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">Traffic</h2>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">App sessions</CardTitle>
              <CardDescription className="text-xs">From session tracking in the app</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <dl className="grid grid-cols-2 gap-2">
                <div className="rounded-md border p-2">
                  <dt className="text-[11px] text-muted-foreground">In the {periodLabel}</dt>
                  <dd className="text-lg font-semibold tabular-nums">{fmtNum(sessions.period)}</dd>
                </div>
                <div className="rounded-md border p-2">
                  <dt className="text-[11px] text-muted-foreground">All time</dt>
                  <dd className="text-lg font-semibold tabular-nums">{fmtNum(sessions.total)}</dd>
                </div>
                <div className="rounded-md border p-2">
                  <dt className="text-[11px] text-muted-foreground">Average length</dt>
                  <dd className="text-lg font-semibold tabular-nums">{fmtDuration(sessions.avg_seconds)}</dd>
                </div>
                <div className="rounded-md border p-2">
                  <dt className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="h-3 w-3" /> Last session
                  </dt>
                  <dd className="text-sm font-medium">{sessions.last_session_at ? fmtDateTime(sessions.last_session_at) : 'Never'}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
          <div className="lg:col-span-2">
            <BarChart title="Sessions" unit={['session', 'sessions']} points={sessions.by_day} description={`Sessions started per day, ${periodLabel}`} />
          </div>
        </div>
      </section>

      {/* Catalog */}
      <section aria-label="Catalog" className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">Catalog</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <BarChart title="Products added" unit={['product', 'products']} points={catalog.products_by_day} description={`New products per day, ${periodLabel}`} />
          <BarChart title="Flyers added" unit={['flyer', 'flyers']} points={catalog.flyers_by_day} description={`New flyers per day, ${periodLabel}`} />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <RankList
            title="Live products by store"
            description="In-date products that are switched on"
            items={catalog.products_by_store.map((s) => ({ label: s.store, n: s.n }))}
            empty="No live products."
          />
          <RankList
            title="Top categories"
            description="Live products, top 10"
            items={catalog.top_categories.map((c) => ({ label: c.category, n: c.n }))}
            empty="No categories yet."
          />
        </div>
      </section>
    </div>
  );
}
export default AnalyticsView;