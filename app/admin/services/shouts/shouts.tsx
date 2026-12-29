import { supabase } from '../../utils/supabase';
import { APP_TIME_ZONE, isInDailyWindow } from './schedule';

/**
 * Stored status. "Scheduled" and "Expired" are NOT stored: they are worked out
 * from the dates (see getShoutState), so no background job has to flip rows and
 * nothing goes stale.
 */
export type ShoutStatus = 'draft' | 'published' | 'archived';
export type ShoutMediaType = 'photo' | 'video';

/** What the admin shows. Derived from status + dates. */
export type ShoutState = 'live' | 'scheduled' | 'expired' | 'draft' | 'archived';

/**
 * A row of the existing `shouts` table.
 *  image_url  photo/GIF, or the poster image of a video   (existing column)
 *  video_url  the video file, only when media_type = 'video'
 *  expiry     when it ends. Required and read by older code, so the service stores
 *             "no end" as 2099-12-31 and drafts/archived as already expired.
 *  expires_at the end the admin chose; null = no end
 *  duration   seconds on screen (existing column, left alone)
 */
interface ShoutRow {
  id: string;
  title: string;
  content: string;
  image_url: string | null;
  video_url: string | null;
  media_type: ShoutMediaType;
  status: ShoutStatus;
  publish_at: string | null;
  expires_at: string | null;
  expiry: string;
  daily_start: string | null; // Postgres time, e.g. "16:00:00"
  daily_end: string | null;
  timezone: string;
  store_id: number | null;
  author_name: string | null;
  is_featured: boolean;
  views: number;
  clicks: number;
  shares: number;
  saves: number;
  duration: number;
  created_at: string;
  updated_at: string;
  stores: { brand: string; logo: string | null; active: boolean } | null;
}

/** A shout as the UI uses it. All row <-> UI naming lives in rowToShout / inputToRow. */
export interface Shout {
  id: string;
  title: string;
  content: string;
  mediaType: ShoutMediaType;
  mediaUrl: string | null; // the photo, or the video file
  thumbnailUrl: string | null; // the photo itself, or a video's poster
  status: ShoutStatus;
  publishAt: string | null;
  expiresAt: string | null; // null = no end
  dailyStart: string | null; // "HH:mm" - with dailyEnd, the hours of the day it shows
  dailyEnd: string | null;
  timeZone: string; // the clock dailyStart / dailyEnd are read on
  storeId: number | null;
  storeBrand: string | null;
  storeLogo: string | null;
  storeActive: boolean | null; // null when the shout has no store
  authorName: string | null; // the name shown when the shout is not from a store
  displayName: string; // store brand, else authorName, else the default
  isFeatured: boolean;
  views: number;
  clicks: number;
  shares: number;
  saves: number;
  createdAt: string;
  updatedAt: string;
}

export interface ShoutInput {
  title: string;
  content: string;
  mediaType: ShoutMediaType;
  mediaUrl: string | null; // the photo, or the video file
  thumbnailUrl: string | null; // a video's poster (ignored for photos)
  status: ShoutStatus;
  publishAt: string | null; // ISO
  expiresAt: string | null; // ISO, null = no end
  dailyStart: string | null; // "HH:mm", null = all day
  dailyEnd: string | null; // "HH:mm"
  timeZone: string;
  storeId: number | null; // null when the shout is not from a store
  authorName: string | null; // used when storeId is null
  isFeatured: boolean;
}

export interface StoreOption {
  id: number;
  brand: string;
  logo: string | null;
  active: boolean;
}

/** Shown for shouts that are not from a store and have no name of their own. */
export const DEFAULT_AUTHOR_NAME = 'Bigdealz';

/** `expiry` cannot be empty, so "no end" is stored as this far-future date. */
export const NO_END_EXPIRY = '2099-12-31T00:00:00.000Z';

const BUCKET = 'shouts';
const SELECT = '*, stores(brand, logo, active)';

export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // Supabase's default upload limit

const isNoEnd = (iso: string) => new Date(iso).getFullYear() >= 2099;

function rowToShout(row: ShoutRow): Shout {
  const isVideo = row.media_type === 'video';
  // For published shouts the end is the chosen end, or the legacy `expiry` (older rows only have that).
  // Drafts and archived shouts keep a placeholder in `expiry`, so only the chosen end counts for them.
  const expiresAt =
    row.status === 'published'
      ? (row.expires_at ?? (isNoEnd(row.expiry) ? null : row.expiry))
      : row.expires_at;

  return {
    id: row.id,
    title: row.title,
    content: row.content,
    mediaType: row.media_type,
    mediaUrl: isVideo ? row.video_url : row.image_url,
    thumbnailUrl: row.image_url,
    status: row.status,
    publishAt: row.publish_at,
    expiresAt,
    dailyStart: row.daily_start ? row.daily_start.slice(0, 5) : null,
    dailyEnd: row.daily_end ? row.daily_end.slice(0, 5) : null,
    timeZone: row.timezone || APP_TIME_ZONE,
    storeId: row.store_id,
    storeBrand: row.stores?.brand ?? null,
    storeLogo: row.stores?.logo ?? null,
    storeActive: row.stores ? row.stores.active : null,
    authorName: row.author_name,
    displayName: row.stores?.brand ?? row.author_name ?? DEFAULT_AUTHOR_NAME,
    isFeatured: row.is_featured,
    views: row.views,
    clicks: row.clicks,
    shares: row.shares,
    saves: row.saves,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Turn a full ShoutInput into the columns to write, keeping the legacy `expiry` column in step. */
function inputToRow(input: ShoutInput, nowIso: string): Record<string, unknown> {
  const published = input.status === 'published';
  return {
    title: input.title,
    content: input.content,
    media_type: input.mediaType,
    image_url: input.mediaType === 'photo' ? input.mediaUrl : input.thumbnailUrl,
    video_url: input.mediaType === 'video' ? input.mediaUrl : null,
    status: input.status,
    publish_at: input.publishAt,
    expires_at: input.expiresAt,
    // Older code decides "is it still showing" from `expiry` alone: drafts and archived shouts get a
    // date that has already passed, published ones the chosen end (or 2099 for no end).
    expiry: published ? (input.expiresAt ?? NO_END_EXPIRY) : nowIso,
    daily_start: input.dailyStart,
    daily_end: input.dailyEnd,
    timezone: input.timeZone,
    store_id: input.storeId,
    author_name: input.authorName,
    is_featured: input.isFeatured,
  };
}

/**
 * What a shout is doing right now (by date range only; for "is it inside its daily hours
 * at this moment" use isInDailyWindow from ./schedule):
 *  - draft / archived: as stored
 *  - published + expiry passed      -> expired
 *  - published + publish date ahead -> scheduled
 *  - otherwise                      -> live
 */
export function getShoutState(shout: Shout, now: number = Date.now()): ShoutState {
  if (shout.status === 'archived') return 'archived';
  if (shout.status === 'draft') return 'draft';
  if (shout.expiresAt && new Date(shout.expiresAt).getTime() <= now) return 'expired';
  if (shout.publishAt && new Date(shout.publishAt).getTime() > now) return 'scheduled';
  return 'live';
}

/**
 * Is the app showing this shout right now? The same rules as the `shouts_live` database view:
 * published, started, not ended, inside its daily hours, and its store (if any) switched on.
 */
export function isShowingNow(shout: Shout, now: number = Date.now()): boolean {
  return (
    getShoutState(shout, now) === 'live' &&
    shout.storeActive !== false &&
    isInDailyWindow(shout.dailyStart, shout.dailyEnd, shout.timeZone, now)
  );
}

/**
 * Blocked changes do not raise an error: with row-level security, an update or delete that is not
 * allowed simply matches no rows. So every change asks for the rows it touched and checks.
 */
function assertChanged(rows: unknown[] | null, what: string): void {
  if (!rows || rows.length === 0) {
    throw new Error(
      `Could not ${what}. The shouts table may be blocking changes (see shouts_admin_access.sql), or this shout no longer exists.`
    );
  }
}

/**
 * "2026-10-10T09:00" from a <input type="datetime-local"> -> ISO, read on the BROWSER's clock.
 * Shout schedules are set on the app clock instead: use zonedToIso from ./schedule for those.
 */
export function toDbDate(localValue: string): string | null {
  if (!localValue) return null;
  const d = new Date(localValue);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** ISO from the database -> "2026-10-10T09:00" in the viewer's timezone, for datetime-local inputs. */
export function toInputDate(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * All shouts, newest first, with their store.
 * NOTE: `shouts` has row-level security with only an insert policy, so reading it needs a
 * select policy (or a server-side call). The create page does not use this.
 */
export async function getShouts(): Promise<Shout[]> {
  const { data, error } = await supabase
    .from('shouts')
    .select(SELECT)
    .order('created_at', { ascending: false })
    .limit(1000);

  if (error) {
    throw new Error(`Failed to fetch shouts: ${error.message}`);
  }
  return ((data ?? []) as unknown as ShoutRow[]).map(rowToShout);
}

/** Stores a shout can be attached to. */
export async function getStoreOptions(): Promise<StoreOption[]> {
  const { data, error } = await supabase
    .from('stores')
    .select('id, brand, logo, active')
    .order('brand', { ascending: true });

  if (error) {
    throw new Error(`Failed to fetch stores: ${error.message}`);
  }
  return (data ?? []) as StoreOption[];
}

/**
 * Create a shout. The table only allows inserts to the public role (no read-back), so the id is
 * made here and the saved shout is built from what was sent. Pass the chosen store so its name
 * and logo are on the returned shout.
 */
export async function createShout(
  input: ShoutInput,
  store?: Pick<StoreOption, 'brand' | 'logo' | 'active'> | null
): Promise<Shout> {
  const id = crypto.randomUUID();
  const nowIso = new Date().toISOString();

  const { error } = await supabase.from('shouts').insert([{ id, ...inputToRow(input, nowIso) }]);

  if (error) {
    throw new Error(`Failed to create shout: ${error.message}`);
  }

  return {
    id,
    title: input.title,
    content: input.content,
    mediaType: input.mediaType,
    mediaUrl: input.mediaUrl,
    thumbnailUrl: input.mediaType === 'photo' ? input.mediaUrl : input.thumbnailUrl,
    status: input.status,
    publishAt: input.publishAt,
    expiresAt: input.expiresAt,
    dailyStart: input.dailyStart,
    dailyEnd: input.dailyEnd,
    timeZone: input.timeZone,
    storeId: input.storeId,
    storeBrand: store?.brand ?? null,
    storeLogo: store?.logo ?? null,
    storeActive: store ? store.active : null,
    authorName: input.authorName,
    displayName: store?.brand ?? input.authorName ?? DEFAULT_AUTHOR_NAME,
    isFeatured: input.isFeatured,
    views: 0,
    clicks: 0,
    shares: 0,
    saves: 0,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

/** Replace a shout's contents (needs update access on `shouts`, see getShouts). */
export async function updateShout(id: string, input: ShoutInput): Promise<void> {
  const { data, error } = await supabase
    .from('shouts')
    .update(inputToRow(input, new Date().toISOString()))
    .eq('id', id)
    .select('id');

  if (error) {
    throw new Error(`Failed to update shout: ${error.message}`);
  }
  assertChanged(data, 'update the shout');
}

/** Change just the wording, who it is posted by, and the featured flag. */
export async function updateShoutDetails(
  id: string,
  details: { title: string; content: string; storeId: number | null; authorName: string | null; isFeatured: boolean }
): Promise<void> {
  const { data, error } = await supabase
    .from('shouts')
    .update({
      title: details.title,
      content: details.content,
      store_id: details.storeId,
      author_name: details.authorName,
      is_featured: details.isFeatured,
    })
    .eq('id', id)
    .select('id');

  if (error) {
    throw new Error(`Failed to update shout: ${error.message}`);
  }
  assertChanged(data, 'update the shout');
}

/** Move the end of a published shout (null = no end). Keeps the legacy `expiry` column in step. */
export async function setShoutEnd(id: string, expiresAt: string | null): Promise<void> {
  const { data, error } = await supabase
    .from('shouts')
    .update({ expires_at: expiresAt, expiry: expiresAt ?? NO_END_EXPIRY })
    .eq('id', id)
    .eq('status', 'published')
    .select('id');

  if (error) {
    throw new Error(`Failed to change the end date: ${error.message}`);
  }
  assertChanged(data, 'change the end date');
}

/**
 * Move a shout between draft / published / archived. Publishing sets the end from `expiresAt`
 * (null = no end); pass it, or the shout's current chosen end is kept.
 */
export async function setShoutStatus(
  id: string,
  status: ShoutStatus,
  dates: { publishAt?: string | null; expiresAt?: string | null } = {}
): Promise<void> {
  const update: Record<string, unknown> = { status };
  if (dates.publishAt !== undefined) update.publish_at = dates.publishAt;
  if (dates.expiresAt !== undefined) update.expires_at = dates.expiresAt;

  if (status === 'published') {
    let expiresAt = dates.expiresAt;
    if (expiresAt === undefined) {
      const { data, error } = await supabase.from('shouts').select('expires_at').eq('id', id).single();
      if (error) throw new Error(`Failed to change shout status: ${error.message}`);
      expiresAt = (data as { expires_at: string | null }).expires_at;
    }
    update.expiry = expiresAt ?? NO_END_EXPIRY;
  } else {
    update.expiry = new Date().toISOString();
  }

  const { data, error } = await supabase.from('shouts').update(update).eq('id', id).select('id');

  if (error) {
    throw new Error(`Failed to change shout status: ${error.message}`);
  }
  assertChanged(data, 'change the shout status');
}

export async function setShoutFeatured(id: string, isFeatured: boolean): Promise<void> {
  const { data, error } = await supabase.from('shouts').update({ is_featured: isFeatured }).eq('id', id).select('id');

  if (error) {
    throw new Error(`Failed to update shout: ${error.message}`);
  }
  assertChanged(data, 'update the shout');
}

export async function deleteShout(id: string): Promise<void> {
  const { data, error } = await supabase.from('shouts').delete().eq('id', id).select('id');

  if (error) {
    throw new Error(`Failed to delete shout: ${error.message}`);
  }
  assertChanged(data, 'delete the shout');
}

/**
 * Upload a photo, video or poster image to the public `shouts` bucket and return its URL.
 * Files are named like the existing ones (a unique name at the top of the bucket) and get a
 * one-year cache: a name is never reused, so apps and CDNs can cache the file forever.
 */
export async function uploadShoutFile(file: File | Blob): Promise<string> {
  const nameExt = file instanceof File && file.name.includes('.') ? file.name.split('.').pop() : undefined;
  const ext = (nameExt || file.type.split('/')[1] || 'bin').toLowerCase();
  const path = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type || undefined,
  });

  if (error) {
    throw new Error(`Failed to upload file: ${error.message}`);
  }
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/**
 * Grab a frame from a video file to use as its poster image (scaled to 960px wide).
 * Resolves to null if the browser cannot decode the video.
 */
export function captureVideoFrame(file: File, atSeconds = 0.5): Promise<Blob | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    const finish = (blob: Blob | null) => {
      URL.revokeObjectURL(url);
      resolve(blob);
    };

    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = url;
    video.onerror = () => finish(null);
    video.onloadedmetadata = () => {
      video.currentTime = Math.min(atSeconds, (video.duration || 1) / 2);
    };
    video.onseeked = () => {
      const scale = Math.min(1, 960 / (video.videoWidth || 960));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round((video.videoWidth || 960) * scale);
      canvas.height = Math.round((video.videoHeight || 540) * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return finish(null);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => finish(blob), 'image/jpeg', 0.85);
    };
  });
}