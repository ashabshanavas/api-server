/**
 * Shout scheduling. Pure functions, no network, so the create page and the
 * management page can share them.
 *
 * A shout shows when ALL of these are true:
 *   1. now is on or after publishAt
 *   2. now is before expiresAt (or it has no end)
 *   3. if it has daily hours: the current time of day, in the shout's time zone,
 *      is inside [dailyStart, dailyEnd). If dailyEnd is earlier than dailyStart the
 *      window runs past midnight (for example 22:00 to 02:00).
 *
 * Every time the admin types is read in the APP time zone (not the browser's), so an
 * admin in India setting "4 PM to 7 PM" gets 4 PM to 7 PM for shoppers in Qatar.
 */

/** Change these two lines if your shoppers are not in Qatar. */
export const APP_TIME_ZONE = 'Asia/Qatar';
export const APP_TIME_ZONE_LABEL = 'Qatar time (UTC+3)';

export type StartMode = 'now' | 'at';
export type EndMode = 'duration' | 'until' | 'never';
export type DurationUnit = 'hours' | 'days';

/** What the form collects. Date-times are "YYYY-MM-DDTHH:mm" and times are "HH:mm", all in timeZone. */
export interface ScheduleSpec {
  timeZone: string;
  startMode: StartMode;
  startAt: string;
  endMode: EndMode;
  durationValue: number;
  durationUnit: DurationUnit;
  endAt: string;
  dailyWindow: boolean;
  dailyStart: string;
  dailyEnd: string;
}

/** One stretch of time during which the shout shows. end is null when it never ends. */
export interface ShoutWindow {
  start: string; // ISO
  end: string | null; // ISO
}

export interface ComputedSchedule {
  publishAt: string; // ISO
  expiresAt: string | null; // ISO
  dailyStart: string | null; // "HH:mm"
  dailyEnd: string | null; // "HH:mm"
  windows: ShoutWindow[]; // every stretch it shows, in order
  repeatsForever: boolean; // daily hours with no end date: only the first two weeks are listed
}

export type ScheduleResult = { ok: true; value: ComputedSchedule } | { ok: false; error: string };

const HOUR = 3_600_000;
const DAY = 86_400_000;
const LOCAL_DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const LOCAL_TIME = /^\d{2}:\d{2}$/;

/** How far ahead of UTC the time zone is at this instant, in ms. */
function tzOffsetMs(ts: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(ts));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  const asIfUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return asIfUtc - Math.floor(ts / 1000) * 1000;
}

/** "2026-10-24T16:00" as seen on a clock in timeZone -> the real instant, as ISO. Null if the input is not valid. */
export function zonedToIso(local: string, timeZone: string): string | null {
  if (!LOCAL_DATETIME.test(local)) return null;
  const [datePart, timePart] = local.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm] = timePart.split(':').map(Number);
  const asUtc = Date.UTC(y, m - 1, d, hh, mm);
  if (Number.isNaN(asUtc)) return null;

  let ts = asUtc - tzOffsetMs(asUtc, timeZone);
  const corrected = asUtc - tzOffsetMs(ts, timeZone); // second pass settles daylight-saving edges
  if (corrected !== ts) ts = corrected;
  return new Date(ts).toISOString();
}

/** Format an instant as it reads on a clock in timeZone. */
export function formatInZone(iso: string, timeZone: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(undefined, { timeZone, ...options }).format(new Date(iso));
}

/** "YYYY-MM-DD" of an instant in timeZone. */
export function dateInZone(ts: number, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(ts));
}

/** Calendar arithmetic on "YYYY-MM-DD" that does not depend on any time zone. */
function addDays(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

const atZone = (date: string, time: string, timeZone: string): number =>
  Date.parse(zonedToIso(`${date}T${time}`, timeZone) as string);

const fail = (error: string): ScheduleResult => ({ ok: false, error });

/**
 * Turn the form into real dates plus the list of stretches it will show.
 * "For N days" with daily hours means N days that have a window, counting from the
 * first day that still has one ahead of it.
 */
export function computeSchedule(spec: ScheduleSpec, now: number = Date.now()): ScheduleResult {
  const tz = spec.timeZone;

  // Start
  let startTs = now;
  if (spec.startMode === 'at') {
    const iso = zonedToIso(spec.startAt, tz);
    if (!iso) return fail('Choose the date and time it starts.');
    startTs = Date.parse(iso);
  }

  // Daily hours
  const usesWindow = spec.dailyWindow;
  let dailyStart: string | null = null;
  let dailyEnd: string | null = null;
  if (usesWindow) {
    if (!LOCAL_TIME.test(spec.dailyStart) || !LOCAL_TIME.test(spec.dailyEnd)) return fail('Set the daily start and end times.');
    if (spec.dailyStart === spec.dailyEnd) return fail('The daily start and end times must be different.');
    dailyStart = spec.dailyStart;
    dailyEnd = spec.dailyEnd;
  }
  const overnight = usesWindow && (dailyEnd as string) < (dailyStart as string);
  const windowEndDate = (day: string) => (overnight ? addDays(day, 1) : day);

  // First day that still has a window ahead of it
  let firstDay = dateInZone(startTs, tz);
  if (usesWindow && startTs >= atZone(windowEndDate(firstDay), dailyEnd as string, tz)) {
    firstDay = addDays(firstDay, 1);
  }

  // End
  let endTs: number | null = null;
  if (spec.endMode === 'until') {
    const iso = zonedToIso(spec.endAt, tz);
    if (!iso) return fail('Choose the date and time it ends.');
    endTs = Date.parse(iso);
  } else if (spec.endMode === 'duration') {
    const n = Math.floor(Number(spec.durationValue));
    if (!Number.isFinite(n) || n < 1) return fail('Enter a duration of at least 1.');
    if (spec.durationUnit === 'hours') {
      if (n > 24 * 90) return fail('Use days for anything longer than 90 days.');
      endTs = startTs + n * HOUR;
    } else {
      if (n > 365) return fail('The longest duration is 365 days.');
      endTs = usesWindow
        ? atZone(windowEndDate(addDays(firstDay, n - 1)), dailyEnd as string, tz)
        : startTs + n * DAY;
    }
  }
  if (endTs !== null && endTs <= startTs) return fail('It has to end after it starts.');
  if (endTs !== null && endTs <= now) return fail('That end time has already passed.');

  // Every stretch it will show
  const windows: ShoutWindow[] = [];
  const iso = (ts: number) => new Date(ts).toISOString();
  const repeatsForever = usesWindow && endTs === null;

  if (!usesWindow) {
    windows.push({ start: iso(startTs), end: endTs === null ? null : iso(endTs) });
  } else {
    let day = firstDay;
    for (let i = 0; i < 400; i += 1) {
      const wStart = atZone(day, dailyStart as string, tz);
      const wEnd = atZone(windowEndDate(day), dailyEnd as string, tz);
      if (endTs !== null && wStart >= endTs) break;
      if (repeatsForever && i >= 14) break;
      const from = Math.max(wStart, startTs);
      const to = endTs === null ? wEnd : Math.min(wEnd, endTs);
      if (to > from) windows.push({ start: iso(from), end: iso(to) });
      day = addDays(day, 1);
    }
    if (windows.length === 0) return fail('No time is left inside the daily hours before it ends.');
  }

  return {
    ok: true,
    value: {
      publishAt: iso(startTs),
      expiresAt: endTs === null ? null : iso(endTs),
      dailyStart,
      dailyEnd,
      windows,
      repeatsForever,
    },
  };
}

/** "Sat 24 Oct · 4:00 PM – 7:00 PM" (or a longer form when it spans days). */
export function formatWindow(window: ShoutWindow, timeZone: string): string {
  const day = (iso: string) => formatInZone(iso, timeZone, { weekday: 'short', day: 'numeric', month: 'short' });
  const time = (iso: string) => formatInZone(iso, timeZone, { hour: 'numeric', minute: '2-digit' });

  if (!window.end) return `${day(window.start)}, ${time(window.start)} onwards`;
  if (day(window.start) === day(window.end)) return `${day(window.start)} · ${time(window.start)} – ${time(window.end)}`;
  return `${day(window.start)}, ${time(window.start)} → ${day(window.end)}, ${time(window.end)}`;
}

/** "16:00" -> "4:00 PM" */
export function formatTimeOfDay(time: string): string {
  const [h, m] = time.split(':').map(Number);
  return new Date(Date.UTC(2000, 0, 1, h, m)).toLocaleTimeString(undefined, {
    timeZone: 'UTC',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Is "now" inside the shout's daily hours? True when it has none.
 * The database view does the same check for the app feed; this one is for the admin pages.
 */
export function isInDailyWindow(
  dailyStart: string | null,
  dailyEnd: string | null,
  timeZone: string,
  now: number = Date.now()
): boolean {
  if (!dailyStart || !dailyEnd) return true;
  const toMinutes = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(new Date(now));
  const current = Number(parts.find((p) => p.type === 'hour')?.value) * 60 + Number(parts.find((p) => p.type === 'minute')?.value);
  const start = toMinutes(dailyStart);
  const end = toMinutes(dailyEnd);
  return start < end ? current >= start && current < end : current >= start || current < end;
}

/**
 * The next moment a shout starts showing, or null if it will never show again.
 * Returns `now` when it is already showing (ignoring status and store: the caller checks those).
 * Takes the start date, the end date and the daily hours into account.
 */
export function nextOpening(
  opts: {
    publishAt: string | null;
    expiresAt: string | null;
    dailyStart: string | null;
    dailyEnd: string | null;
    timeZone: string;
  },
  now: number = Date.now()
): number | null {
  const startMs = opts.publishAt ? Date.parse(opts.publishAt) : 0;
  const endMs = opts.expiresAt ? Date.parse(opts.expiresAt) : Infinity;
  const base = Math.max(now, startMs);
  let open = base;

  if (opts.dailyStart && opts.dailyEnd && !isInDailyWindow(opts.dailyStart, opts.dailyEnd, opts.timeZone, base)) {
    const day = dateInZone(base, opts.timeZone);
    const today = atZone(day, opts.dailyStart, opts.timeZone);
    open = today >= base ? today : atZone(addDays(day, 1), opts.dailyStart, opts.timeZone);
  }
  return open < endMs ? open : null;
}