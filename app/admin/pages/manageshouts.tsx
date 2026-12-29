'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Eye,
  Trash2,
  Star,
  StarOff,
  Play,
  MoreHorizontal,
  Megaphone,
  Pencil,
  Plus,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Archive,
  ArchiveRestore,
  Send,
  FileText,
  CalendarPlus,
  Clock,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { FeedPreview } from './shouts';
import {
  getShouts,
  getStoreOptions,
  setShoutStatus,
  setShoutFeatured,
  setShoutEnd,
  updateShoutDetails,
  deleteShout,
  getShoutState,
  isShowingNow,
  DEFAULT_AUTHOR_NAME,
  Shout,
  ShoutState,
  StoreOption,
} from '../services/shouts/shouts';
import {
  APP_TIME_ZONE,
  APP_TIME_ZONE_LABEL,
  computeSchedule,
  dateInZone,
  formatInZone,
  formatTimeOfDay,
  formatWindow,
  nextOpening,
  DurationUnit,
} from '../services/shouts/schedule';

const ITEMS_PER_PAGE = 10;
const TITLE_MAX = 80;
const CONTENT_MAX = 300;
const DAY_MS = 86_400_000;

type StateFilter = 'All' | 'showing' | ShoutState;

const STATE_STYLES: Record<ShoutState, { dot: string; text: string; label: string }> = {
  live: { dot: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-400', label: 'Live' },
  scheduled: { dot: 'bg-blue-500', text: 'text-blue-700 dark:text-blue-400', label: 'Scheduled' },
  expired: { dot: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-400', label: 'Expired' },
  draft: { dot: 'bg-zinc-400', text: 'text-muted-foreground', label: 'Draft' },
  archived: { dot: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-400', label: 'Archived' },
};

const STATE_FILTERS: { value: StateFilter; label: string }[] = [
  { value: 'All', label: 'All statuses' },
  { value: 'showing', label: 'Showing now' },
  { value: 'live', label: 'Live' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'expired', label: 'Expired' },
  { value: 'draft', label: 'Draft' },
  { value: 'archived', label: 'Archived' },
];

const inputCls =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring';

const errMessage = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

// Everything is shown on the app clock, so the admin sees what shoppers see.
const fmtDate = (iso?: string | null) =>
  iso
    ? formatInZone(iso, APP_TIME_ZONE, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
    : '—';

interface RowInfo {
  shout: Shout;
  state: ShoutState;
  showing: boolean;
  storeOff: boolean;
  outsideHours: boolean;
}

function StateBadge({ info }: { info: RowInfo }) {
  const s = STATE_STYLES[info.state];
  return (
    <div className="flex flex-col gap-0.5">
      <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${s.text}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
        {s.label}
      </span>
      {info.state === 'live' &&
        (info.storeOff ? (
          <span className="text-[11px] text-amber-600">Store off, not in app</span>
        ) : info.outsideHours ? (
          <span className="text-[11px] text-muted-foreground">Outside daily hours</span>
        ) : (
          <span className="text-[11px] text-emerald-600">Showing now</span>
        ))}
    </div>
  );
}

/** Manage shouts that already exist. Creating them is on the Shouts page; pass onCreate to link to it. */
export function ManageShouts({ onCreate }: { onCreate?: () => void }) {
  const [shouts, setShouts] = useState<Shout[]>([]);
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [stateFilter, setStateFilter] = useState<StateFilter>('All');
  const [storeFilter, setStoreFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [previewShout, setPreviewShout] = useState<Shout | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Shout | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Publish dialog
  const [publishTarget, setPublishTarget] = useState<Shout | null>(null);
  const [pubValue, setPubValue] = useState('1');
  const [pubUnit, setPubUnit] = useState<DurationUnit>('days');
  const [pubNoEnd, setPubNoEnd] = useState(false);

  // Edit dialog
  const [editTarget, setEditTarget] = useState<Shout | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editPostedBy, setEditPostedBy] = useState<'store' | 'custom'>('store');
  const [editStoreId, setEditStoreId] = useState('');
  const [editAuthor, setEditAuthor] = useState(DEFAULT_AUTHOR_NAME);
  const [editFeatured, setEditFeatured] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoadError(null);
      const [shoutData, storeData] = await Promise.all([getShouts(), getStoreOptions()]);
      setShouts(shoutData);
      setStores(storeData);
    } catch (err: unknown) {
      console.error('Failed to load shouts:', err);
      setLoadError(errMessage(err, 'Failed to load shouts.'));
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    await loadData();
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData();
  }, []);

  // ---- derived -------------------------------------------------------------------
  const rows: RowInfo[] = useMemo(() => {
    const now = Date.now();
    return shouts.map((shout) => {
      const state = getShoutState(shout, now);
      const showing = isShowingNow(shout, now);
      const storeOff = shout.storeActive === false;
      return { shout, state, showing, storeOff, outsideHours: state === 'live' && !storeOff && !showing };
    });
  }, [shouts]);

  // What shoppers see right now, and what opens later today (on the app clock)
  const lineup = useMemo(() => {
    const now = Date.now();
    const today = dateInZone(now, APP_TIME_ZONE);
    const showing = rows
      .filter((r) => r.showing)
      .sort(
        (a, b) =>
          Number(b.shout.isFeatured) - Number(a.shout.isFeatured) ||
          Date.parse(b.shout.publishAt ?? b.shout.createdAt) - Date.parse(a.shout.publishAt ?? a.shout.createdAt)
      );
    const later = rows
      .filter((r) => (r.state === 'live' || r.state === 'scheduled') && !r.storeOff && !r.showing)
      .map((r) => ({
        info: r,
        opensAt: nextOpening(
          {
            publishAt: r.shout.publishAt,
            expiresAt: r.shout.expiresAt,
            dailyStart: r.shout.dailyStart,
            dailyEnd: r.shout.dailyEnd,
            timeZone: r.shout.timeZone,
          },
          now
        ),
      }))
      .filter((x): x is { info: RowInfo; opensAt: number } => x.opensAt !== null && x.opensAt > now && dateInZone(x.opensAt, APP_TIME_ZONE) === today)
      .sort((a, b) => a.opensAt - b.opensAt);
    return { showing, later };
  }, [rows]);

  const storeFilterOptions = useMemo(() => {
    const seen = new Map<number, string>();
    shouts.forEach((s) => {
      if (s.storeId !== null && s.storeBrand) seen.set(s.storeId, s.storeBrand);
    });
    return Array.from(seen, ([id, brand]) => ({ id, brand })).sort((a, b) => a.brand.localeCompare(b.brand));
  }, [shouts]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return rows.filter((r) => {
      if (q && !r.shout.title.toLowerCase().includes(q) && !r.shout.displayName.toLowerCase().includes(q)) return false;
      if (stateFilter === 'showing' && !r.showing) return false;
      if (stateFilter !== 'All' && stateFilter !== 'showing' && r.state !== stateFilter) return false;
      if (storeFilter === 'none' && r.shout.storeId !== null) return false;
      if (storeFilter !== 'All' && storeFilter !== 'none' && String(r.shout.storeId) !== storeFilter) return false;
      return true;
    });
  }, [rows, searchQuery, stateFilter, storeFilter]);

  const totalPages = Math.ceil(filteredRows.length / ITEMS_PER_PAGE) || 1;
  const pagedRows = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredRows.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredRows, currentPage]);

  const counts = useMemo(
    () => ({
      total: shouts.length,
      showing: lineup.showing.length,
      scheduled: rows.filter((r) => r.state === 'scheduled').length,
      views: shouts.reduce((n, s) => n + s.views, 0),
    }),
    [rows, shouts, lineup]
  );

  // ---- actions (the row updates at once; undone if the save fails) ---------------------
  const runAction = async (id: string, patch: Partial<Shout>, action: () => Promise<void>) => {
    const before = shouts;
    setActionError(null);
    setBusyId(id);
    setShouts((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    try {
      await action();
    } catch (err: unknown) {
      setShouts(before);
      setActionError(errMessage(err, 'That change could not be saved.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveToDraft = (s: Shout) => runAction(s.id, { status: 'draft' }, () => setShoutStatus(s.id, 'draft'));
  const handleArchive = (s: Shout) => runAction(s.id, { status: 'archived' }, () => setShoutStatus(s.id, 'archived'));
  const handleRestore = (s: Shout) => runAction(s.id, { status: 'draft' }, () => setShoutStatus(s.id, 'draft'));
  const handleToggleFeatured = (s: Shout) =>
    runAction(s.id, { isFeatured: !s.isFeatured }, () => setShoutFeatured(s.id, !s.isFeatured));

  const handleExtend = (s: Shout, days: number) => {
    const now = Date.now();
    const base = s.expiresAt && Date.parse(s.expiresAt) > now ? Date.parse(s.expiresAt) : now;
    const end = new Date(base + days * DAY_MS).toISOString();
    return runAction(s.id, { expiresAt: end }, () => setShoutEnd(s.id, end));
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await deleteShout(deleteTarget.id);
      setShouts((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    } catch (err: unknown) {
      setActionError(errMessage(err, 'Failed to delete shout.'));
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  // ---- publish dialog ------------------------------------------------------------
  const openPublish = (s: Shout) => {
    const start = Date.parse(s.publishAt ?? s.createdAt);
    const length = s.expiresAt ? Date.parse(s.expiresAt) - start : 0;
    if (length >= DAY_MS) {
      setPubValue(String(Math.round(length / DAY_MS)));
      setPubUnit('days');
    } else if (length > 0) {
      setPubValue(String(Math.max(1, Math.round(length / 3_600_000))));
      setPubUnit('hours');
    } else {
      setPubValue('1');
      setPubUnit('days');
    }
    setPubNoEnd(false);
    setPublishTarget(s);
  };

  // Starts now; keeps the shout's own daily hours
  const publishPlan = publishTarget
    ? computeSchedule({
        timeZone: publishTarget.timeZone,
        startMode: 'now',
        startAt: '',
        endMode: pubNoEnd ? 'never' : 'duration',
        durationValue: Number(pubValue),
        durationUnit: pubUnit,
        endAt: '',
        dailyWindow: !!publishTarget.dailyStart,
        dailyStart: publishTarget.dailyStart ?? '16:00',
        dailyEnd: publishTarget.dailyEnd ?? '19:00',
      })
    : null;

  const handleConfirmPublish = () => {
    if (!publishTarget) return;
    const result = computeSchedule({
      timeZone: publishTarget.timeZone,
      startMode: 'now',
      startAt: '',
      endMode: pubNoEnd ? 'never' : 'duration',
      durationValue: Number(pubValue),
      durationUnit: pubUnit,
      endAt: '',
      dailyWindow: !!publishTarget.dailyStart,
      dailyStart: publishTarget.dailyStart ?? '16:00',
      dailyEnd: publishTarget.dailyEnd ?? '19:00',
    });
    if (!result.ok) return;
    const { publishAt, expiresAt } = result.value;
    const target = publishTarget;
    setPublishTarget(null);
    void runAction(target.id, { status: 'published', publishAt, expiresAt }, () =>
      setShoutStatus(target.id, 'published', { publishAt, expiresAt })
    );
  };

  // ---- edit dialog ---------------------------------------------------------------
  const openEdit = (s: Shout) => {
    setEditTarget(s);
    setEditTitle(s.title);
    setEditContent(s.content);
    setEditPostedBy(s.storeId !== null ? 'store' : 'custom');
    setEditStoreId(s.storeId !== null ? String(s.storeId) : '');
    setEditAuthor(s.authorName ?? DEFAULT_AUTHOR_NAME);
    setEditFeatured(s.isFeatured);
    setEditError(null);
  };

  const handleSaveEdit = async () => {
    if (!editTarget) return;
    const title = editTitle.trim();
    const content = editContent.trim();
    const author = editAuthor.trim();
    if (!title || title.length > TITLE_MAX) return setEditError(`Add a title of up to ${TITLE_MAX} characters.`);
    if (!content || content.length > CONTENT_MAX) return setEditError(`Add a message of up to ${CONTENT_MAX} characters.`);
    if (editPostedBy === 'store' && !editStoreId) return setEditError('Choose a store, or switch to "Not from a store".');
    if (editPostedBy === 'custom' && (!author || author.length > 40)) return setEditError('Add a name of up to 40 characters.');

    const storeId = editPostedBy === 'store' ? Number(editStoreId) : null;
    const authorName = editPostedBy === 'custom' ? author : null;
    const store = stores.find((x) => x.id === storeId);

    try {
      setEditSaving(true);
      setEditError(null);
      await updateShoutDetails(editTarget.id, { title, content, storeId, authorName, isFeatured: editFeatured });
      setShouts((prev) =>
        prev.map((s) =>
          s.id === editTarget.id
            ? {
                ...s,
                title,
                content,
                storeId,
                authorName,
                isFeatured: editFeatured,
                storeBrand: store?.brand ?? null,
                storeLogo: store?.logo ?? null,
                storeActive: store ? store.active : null,
                displayName: store?.brand ?? authorName ?? DEFAULT_AUTHOR_NAME,
              }
            : s
        )
      );
      setEditTarget(null);
    } catch (err: unknown) {
      setEditError(errMessage(err, 'Failed to save changes.'));
    } finally {
      setEditSaving(false);
    }
  };

  // ---- render --------------------------------------------------------------------
  if (loading && !shouts.length && !loadError) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (loadError && !shouts.length) {
    return (
      <div className="mx-auto max-w-6xl space-y-3">
        <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-4 text-sm font-medium text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <p>{loadError}</p>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh} className="gap-1.5">
          <RefreshCw className="h-3.5 w-3.5" /> Try again
        </Button>
      </div>
    );
  }

  const nowLabel = formatInZone(new Date().toISOString(), APP_TIME_ZONE, { weekday: 'short', hour: 'numeric', minute: '2-digit' });

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Manage shouts</h1>
          <p className="text-sm text-muted-foreground">See what is showing, and change, schedule or remove shouts.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={loading} className="gap-1.5">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </Button>
          {onCreate && (
            <Button onClick={onCreate} className="gap-2">
              <Plus className="h-4 w-4" /> New shout
            </Button>
          )}
        </div>
      </div>

      {actionError && (
        <div className="flex items-start justify-between gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          <span className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" /> {actionError}
          </span>
          <button onClick={() => setActionError(null)} aria-label="Dismiss" className="rounded p-0.5 hover:bg-destructive/10">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Summary */}
      <dl className="grid grid-cols-2 divide-x divide-y overflow-hidden rounded-lg border bg-card sm:grid-cols-4 sm:divide-y-0">
        {[
          ['Total shouts', counts.total],
          ['Showing now', counts.showing],
          ['Scheduled', counts.scheduled],
          ['Total views', counts.views.toLocaleString()],
        ].map(([label, value]) => (
          <div key={label as string} className="px-4 py-3">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 text-xl font-semibold tabular-nums text-foreground">{value}</dd>
          </div>
        ))}
      </dl>

      {/* Right now */}
      <section className="rounded-lg border bg-card p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-foreground">Right now in the app</h2>
          <span className="text-xs text-muted-foreground">
            {nowLabel}, {APP_TIME_ZONE_LABEL}
          </span>
        </div>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">Showing ({lineup.showing.length})</p>
            {lineup.showing.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing is showing at the moment.</p>
            ) : (
              lineup.showing.map(({ shout }) => (
                <p key={shout.id} className="flex items-center gap-2 text-sm">
                  <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-emerald-500" />
                  <span className="truncate font-medium text-foreground">{shout.title}</span>
                  <span className="flex-shrink-0 text-xs text-muted-foreground">
                    {shout.dailyEnd
                      ? `until ${formatTimeOfDay(shout.dailyEnd)}`
                      : shout.expiresAt
                        ? `until ${fmtDate(shout.expiresAt)}`
                        : 'no end'}
                  </span>
                </p>
              ))
            )}
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">Opens later today ({lineup.later.length})</p>
            {lineup.later.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing else opens today.</p>
            ) : (
              lineup.later.map(({ info, opensAt }) => (
                <p key={info.shout.id} className="flex items-center gap-2 text-sm">
                  <Clock className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                  <span className="truncate font-medium text-foreground">{info.shout.title}</span>
                  <span className="flex-shrink-0 text-xs text-muted-foreground">
                    from {formatInZone(new Date(opensAt).toISOString(), APP_TIME_ZONE, { hour: 'numeric', minute: '2-digit' })}
                  </span>
                </p>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Table */}
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="flex flex-wrap items-center gap-3 border-b px-4 py-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by title or store"
              aria-label="Search shouts"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className={`${inputCls} pl-9`}
            />
          </div>
          <select
            value={stateFilter}
            onChange={(e) => {
              setStateFilter(e.target.value as StateFilter);
              setCurrentPage(1);
            }}
            aria-label="Filter by status"
            className={`${inputCls} w-auto`}
          >
            {STATE_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          <select
            value={storeFilter}
            onChange={(e) => {
              setStoreFilter(e.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filter by store"
            className={`${inputCls} w-auto`}
          >
            <option value="All">All posters</option>
            <option value="none">Not from a store</option>
            {storeFilterOptions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.brand}
              </option>
            ))}
          </select>
        </div>

        {filteredRows.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <Megaphone className="h-6 w-6 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">{shouts.length === 0 ? 'No shouts to show' : 'No shouts found'}</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {shouts.length === 0
                ? 'If you know shouts exist, the table may be blocking reads from this page. Run shouts_admin_access.sql, or read them through a server key.'
                : 'Try a different search or filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b bg-muted/40 text-left text-xs font-medium text-muted-foreground">
                  <th className="px-4 py-2.5 font-medium">Shout</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium">Schedule</th>
                  <th className="px-4 py-2.5 text-right font-medium">Views</th>
                  <th className="px-4 py-2.5 text-right font-medium">Clicks</th>
                  <th className="w-28 px-4 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y">
                {pagedRows.map((info) => {
                  const { shout, state } = info;
                  const ctr = shout.views > 0 ? ((shout.clicks / shout.views) * 100).toFixed(1) : null;
                  const canPublish = state === 'draft' || state === 'archived' || state === 'expired' || state === 'scheduled';
                  const canExtend = (state === 'live' || state === 'expired' || state === 'scheduled') && shout.expiresAt !== null;
                  return (
                    <tr key={shout.id} className={`transition-colors hover:bg-muted/30 ${busyId === shout.id ? 'opacity-60' : ''}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-11 flex-shrink-0 overflow-hidden rounded-md bg-muted">
                            {shout.thumbnailUrl && (
                              <img src={shout.thumbnailUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                            )}
                            {shout.mediaType === 'video' && (
                              <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                                <Play className="h-3.5 w-3.5 fill-white text-white" />
                              </span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 truncate font-medium text-foreground">
                              <button type="button" onClick={() => setPreviewShout(shout)} className="truncate text-left hover:underline">
                                {shout.title}
                              </button>
                              {shout.isFeatured && (
                                <Star className="h-3.5 w-3.5 flex-shrink-0 fill-amber-400 text-amber-400" aria-label="Featured" />
                              )}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{shout.displayName}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StateBadge info={info} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground">
                        {state === 'scheduled' && <p>Starts {fmtDate(shout.publishAt)}</p>}
                        {state === 'live' && <p>Since {fmtDate(shout.publishAt ?? shout.createdAt)}</p>}
                        {shout.expiresAt && (
                          <p>
                            {state === 'expired' ? 'Ended' : 'Ends'} {fmtDate(shout.expiresAt)}
                          </p>
                        )}
                        {shout.dailyStart && shout.dailyEnd && (
                          <p>
                            {formatTimeOfDay(shout.dailyStart)} – {formatTimeOfDay(shout.dailyEnd)} daily
                          </p>
                        )}
                        {!shout.expiresAt && !shout.dailyStart && state !== 'scheduled' && state !== 'live' && '—'}
                        {!shout.expiresAt && state === 'live' && !shout.dailyStart && <p>No end</p>}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums text-foreground">{shout.views.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right tabular-nums text-foreground">
                        {shout.clicks.toLocaleString()}
                        {ctr !== null && <p className="text-[11px] text-muted-foreground">{ctr}% CTR</p>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-0.5">
                          <button
                            onClick={() => openEdit(shout)}
                            aria-label={`Edit ${shout.title}`}
                            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setPreviewShout(shout)}
                            aria-label={`Preview ${shout.title}`}
                            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label={`More actions for ${shout.title}`}>
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              }
                            />
                            <DropdownMenuContent align="end">
                              {canPublish && (
                                <DropdownMenuItem onClick={() => openPublish(shout)}>
                                  <Send className="mr-2 h-4 w-4" /> Publish now…
                                </DropdownMenuItem>
                              )}
                              {canExtend && (
                                <>
                                  <DropdownMenuItem onClick={() => handleExtend(shout, 1)}>
                                    <CalendarPlus className="mr-2 h-4 w-4" /> Extend by 1 day
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleExtend(shout, 7)}>
                                    <CalendarPlus className="mr-2 h-4 w-4" /> Extend by 7 days
                                  </DropdownMenuItem>
                                </>
                              )}
                              {(state === 'live' || state === 'scheduled') && (
                                <DropdownMenuItem onClick={() => handleMoveToDraft(shout)}>
                                  <FileText className="mr-2 h-4 w-4" /> Unpublish to draft
                                </DropdownMenuItem>
                              )}
                              {state === 'archived' ? (
                                <DropdownMenuItem onClick={() => handleRestore(shout)}>
                                  <ArchiveRestore className="mr-2 h-4 w-4" /> Restore to draft
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleArchive(shout)}>
                                  <Archive className="mr-2 h-4 w-4" /> Archive
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem onClick={() => handleToggleFeatured(shout)}>
                                {shout.isFeatured ? (
                                  <>
                                    <StarOff className="mr-2 h-4 w-4" /> Remove from featured
                                  </>
                                ) : (
                                  <>
                                    <Star className="mr-2 h-4 w-4" /> Feature in feed
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setDeleteTarget(shout)} className="text-destructive focus:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {filteredRows.length > ITEMS_PER_PAGE && (
          <div className="flex items-center justify-between border-t px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredRows.length)} of{' '}
              {filteredRows.length}
            </p>
            <div className="flex items-center gap-1.5">
              <Button variant="outline" size="sm" className="h-8 px-2" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>
                <ChevronLeft className="h-4 w-4" /> Previous
              </Button>
              <span className="px-2 text-xs text-muted-foreground">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Preview */}
      <Dialog open={!!previewShout} onOpenChange={(open) => !open && setPreviewShout(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Feed preview</DialogTitle>
            <DialogDescription>How this shout looks in the app.</DialogDescription>
          </DialogHeader>
          {previewShout && (
            <FeedPreview
              brand={previewShout.displayName}
              logo={previewShout.storeLogo}
              title={previewShout.title}
              content={previewShout.content}
              mediaType={previewShout.mediaType}
              mediaUrl={previewShout.mediaUrl}
              posterUrl={previewShout.thumbnailUrl}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Publish now */}
      <Dialog open={!!publishTarget} onOpenChange={(open) => !open && setPublishTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Publish now</DialogTitle>
            <DialogDescription>
              “{publishTarget?.title}” starts showing right away. Choose how long it stays up.
              {publishTarget?.dailyStart && publishTarget.dailyEnd
                ? ` It keeps its daily hours, ${formatTimeOfDay(publishTarget.dailyStart)} to ${formatTimeOfDay(publishTarget.dailyEnd)}.`
                : ''}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={pubNoEnd}
                onChange={(e) => setPubNoEnd(e.target.checked)}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              No end date
            </label>
            {!pubNoEnd && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm text-muted-foreground">Stays up for</span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  aria-label="Duration"
                  value={pubValue}
                  onChange={(e) => setPubValue(e.target.value)}
                  className={`${inputCls} w-24`}
                />
                <select
                  aria-label="Duration unit"
                  value={pubUnit}
                  onChange={(e) => setPubUnit(e.target.value as DurationUnit)}
                  className={`${inputCls} w-auto`}
                >
                  <option value="hours">hours</option>
                  <option value="days">days</option>
                </select>
              </div>
            )}
            <div className="rounded-md border bg-muted/40 p-3 text-xs" aria-live="polite">
              {publishPlan?.ok ? (
                <ul className="space-y-0.5 text-muted-foreground">
                  {publishPlan.value.windows.slice(0, 4).map((w) => (
                    <li key={w.start}>{formatWindow(w, APP_TIME_ZONE)}</li>
                  ))}
                  {publishPlan.value.windows.length > 4 && <li>and {publishPlan.value.windows.length - 4} more</li>}
                  {publishPlan.value.repeatsForever && <li>and every day after, until you stop it</li>}
                </ul>
              ) : (
                <p className="text-destructive">{publishPlan?.error}</p>
              )}
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setPublishTarget(null)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmPublish} disabled={!publishPlan?.ok}>
              Publish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit */}
      <Dialog open={!!editTarget} onOpenChange={(open) => !open && setEditTarget(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit shout</DialogTitle>
            <DialogDescription>Change the wording or who it is posted by. To change when it shows, use Publish now or Extend.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="edit-title" className="text-sm font-medium text-foreground">
                Title <span className="font-normal text-muted-foreground">({editTitle.trim().length}/{TITLE_MAX})</span>
              </label>
              <input id="edit-title" type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="edit-content" className="text-sm font-medium text-foreground">
                Message <span className="font-normal text-muted-foreground">({editContent.trim().length}/{CONTENT_MAX})</span>
              </label>
              <textarea id="edit-content" rows={3} value={editContent} onChange={(e) => setEditContent(e.target.value)} className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <span className="text-sm font-medium text-foreground">Posted by</span>
              <div className="inline-flex rounded-md border p-0.5" role="group" aria-label="Posted by">
                {(
                  [
                    ['store', 'A store'],
                    ['custom', 'Not from a store'],
                  ] as const
                ).map(([value, text]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setEditPostedBy(value)}
                    aria-pressed={editPostedBy === value}
                    className={`rounded px-3 py-1 text-sm font-medium transition-colors ${
                      editPostedBy === value ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {text}
                  </button>
                ))}
              </div>
            </div>
            {editPostedBy === 'store' ? (
              <select
                aria-label="Store"
                value={editStoreId}
                onChange={(e) => setEditStoreId(e.target.value)}
                className={inputCls}
              >
                <option value="">Choose a store</option>
                {stores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.brand}
                    {s.active ? '' : ' (off)'}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                aria-label="Name shown in the feed"
                placeholder={DEFAULT_AUTHOR_NAME}
                value={editAuthor}
                onChange={(e) => setEditAuthor(e.target.value)}
                className={inputCls}
              />
            )}
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={editFeatured}
                onChange={(e) => setEditFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              Feature in feed
            </label>
            {editError && (
              <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-2.5 text-xs text-destructive">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" /> {editError}
              </div>
            )}
          </div>
          <DialogFooter className="pt-2">
            <Button variant="outline" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={editSaving} className="gap-2">
              {editSaving && <Loader2 className="h-4 w-4 animate-spin" />} Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete shout</DialogTitle>
            <DialogDescription>
              Delete <strong>{deleteTarget?.title}</strong>? This cannot be undone. To keep it but take it out of the feed, archive it instead.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={deleting}>
              {deleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
export default ManageShouts;