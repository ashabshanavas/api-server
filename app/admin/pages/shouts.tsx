'use client';

import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { ReactElement, ReactNode } from 'react';
import {
  Upload,
  X,
  Share2,
  Bookmark,
  Play,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Plus,
  Clock,
} from 'lucide-react';

import { Button } from '@/components/ui/button';

import {
  getStoreOptions,
  createShout,
  uploadShoutFile,
  captureVideoFrame,
  MAX_PHOTO_BYTES,
  MAX_VIDEO_BYTES,
  DEFAULT_AUTHOR_NAME,
  Shout,
  ShoutInput,
  ShoutMediaType,
  StoreOption,
} from '../services/shouts/shouts';
import {
  APP_TIME_ZONE,
  APP_TIME_ZONE_LABEL,
  computeSchedule,
  formatInZone,
  formatTimeOfDay,
  formatWindow,
  ComputedSchedule,
  DurationUnit,
  EndMode,
  ScheduleSpec,
  StartMode,
} from '../services/shouts/schedule';

const TITLE_MAX = 80;
const CONTENT_MAX = 300;
const PREVIEW_WINDOWS = 5;

const DURATION_PRESETS: { label: string; value: number; unit: DurationUnit }[] = [
  { label: '3 hours', value: 3, unit: 'hours' },
  { label: '6 hours', value: 6, unit: 'hours' },
  { label: '1 day', value: 1, unit: 'days' },
  { label: '3 days', value: 3, unit: 'days' },
  { label: '7 days', value: 7, unit: 'days' },
];

const inputCls =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring';

const errMessage = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

/** Keeps a chosen file together with a preview URL, and frees the URL when it is replaced or the page closes. */
function useFilePreview() {
  const [file, setFileState] = useState<File | null>(null);
  const [url, setUrl] = useState<string | undefined>();
  const urlRef = useRef<string | undefined>(undefined);

  const setFile = useCallback((next: File | null) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = next ? URL.createObjectURL(next) : undefined;
    setFileState(next);
    setUrl(urlRef.current);
  }, []);

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    []
  );

  return { file, url, setFile };
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly (readonly [T, string])[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex flex-wrap rounded-md border p-0.5" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          aria-pressed={value === v}
          className={`rounded px-3 py-1 text-sm font-medium transition-colors ${
            value === v ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  const id = useId();
  const control = isValidElement(children)
    ? cloneElement(children as ReactElement<{ id?: string; 'aria-invalid'?: boolean }>, {
        id,
        'aria-invalid': !!error,
      })
    : children;
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      {control}
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}

export function FeedPreview({
  brand,
  logo,
  title,
  content,
  mediaType,
  mediaUrl,
  posterUrl,
}: {
  brand: string;
  logo?: string | null;
  title: string;
  content: string;
  mediaType: ShoutMediaType;
  mediaUrl?: string | null;
  posterUrl?: string | null;
}) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center gap-2.5 px-4 py-3">
        {logo ? (
          <img src={logo} alt="" className="h-8 w-8 rounded-full border bg-white object-contain" />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
            {(brand || 'B').charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">{brand || 'Brand name'}</p>
          <p className="text-xs text-muted-foreground">Just now</p>
        </div>
      </div>
      <div className="relative aspect-[4/3] bg-muted">
        {mediaType === 'video' && mediaUrl ? (
          <video
            src={mediaUrl}
            poster={posterUrl ?? undefined}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          />
        ) : mediaType === 'photo' && mediaUrl ? (
          <img src={mediaUrl} alt="" className="h-full w-full object-cover" />
        ) : posterUrl ? (
          <>
            <img src={posterUrl} alt="" className="h-full w-full object-cover" />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white">
                <Play className="h-5 w-5 fill-current" />
              </span>
            </span>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">No media yet</div>
        )}
      </div>
      <div className="space-y-1 px-4 py-3">
        <p className="text-sm font-semibold text-foreground">{title || 'Your title appears here'}</p>
        <p className="whitespace-pre-wrap text-sm text-muted-foreground">{content || 'Your message appears here.'}</p>
      </div>
      <div className="flex items-center gap-5 border-t px-4 py-2.5 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Share2 className="h-3.5 w-3.5" /> Share
        </span>
        <span className="flex items-center gap-1.5">
          <Bookmark className="h-3.5 w-3.5" /> Save
        </span>
      </div>
    </div>
  );
}

function UploadBox({
  file,
  accept,
  label,
  hint,
  error,
  onChange,
}: {
  file: File | null;
  accept: string;
  label: string;
  hint: string;
  error?: string;
  onChange: (f: File | null) => void;
}) {
  return (
    <div>
      <div
        className={`relative rounded-md border border-dashed px-4 py-5 text-center transition-colors hover:bg-muted/40 focus-within:ring-2 focus-within:ring-ring ${
          error ? 'border-destructive' : 'border-input'
        }`}
      >
        <input
          type="file"
          accept={accept}
          aria-label={label}
          onChange={(e) => {
            onChange(e.target.files?.[0] ?? null);
            e.target.value = ''; // lets the same file be picked again after removing it
          }}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
        {file ? (
          <div className="flex items-center justify-center gap-2 text-sm">
            <span className="truncate font-medium text-foreground">{file.name}</span>
            <button
              type="button"
              aria-label="Remove file"
              onClick={(e) => {
                e.stopPropagation();
                onChange(null);
              }}
              className="relative z-10 rounded p-0.5 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            <Upload className="mx-auto h-5 w-5 text-muted-foreground" />
            <p className="text-sm text-foreground">
              <span className="font-medium text-primary">Choose a file</span> or drag it here
            </p>
            <p className="text-xs text-muted-foreground">{hint}</p>
          </div>
        )}
      </div>
      {error && <p className="pt-1.5 text-xs text-destructive">{error}</p>}
    </div>
  );
}

/**
 * Create a shout. Managing existing shouts (publish, archive, delete, stats) lives on
 * the management page; pass onCreated to send the admin there after saving.
 */
export function Shouts({ onCreated }: { onCreated?: (shout: Shout) => void }) {
  const [stores, setStores] = useState<StoreOption[]>([]);
  const [storesError, setStoresError] = useState<string | null>(null);

  // Content
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [postedBy, setPostedBy] = useState<'store' | 'custom'>('store');
  const [storeId, setStoreId] = useState('');
  const [authorName, setAuthorName] = useState(DEFAULT_AUTHOR_NAME);
  const [isFeatured, setIsFeatured] = useState(false);

  // Media
  const [mediaType, setMediaType] = useState<ShoutMediaType>('photo');
  const [fileErrors, setFileErrors] = useState<{ media?: string; thumbnail?: string }>({});
  const media = useFilePreview();
  const thumbnail = useFilePreview();

  // Schedule
  const [startMode, setStartMode] = useState<StartMode>('now');
  const [startAt, setStartAt] = useState('');
  const [endMode, setEndMode] = useState<EndMode>('duration');
  const [durationValue, setDurationValue] = useState('1');
  const [durationUnit, setDurationUnit] = useState<DurationUnit>('days');
  const [endAt, setEndAt] = useState('');
  const [dailyWindow, setDailyWindow] = useState(false);
  const [dailyStart, setDailyStart] = useState('16:00');
  const [dailyEnd, setDailyEnd] = useState('19:00');

  // Saving
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [created, setCreated] = useState<{ shout: Shout; target: 'draft' | 'publish'; schedule: ComputedSchedule | null } | null>(null);

  useEffect(() => {
    let cancelled = false;
    getStoreOptions()
      .then((data) => {
        if (!cancelled) setStores(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setStoresError(errMessage(err, 'Could not load stores.'));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const spec: ScheduleSpec = {
    timeZone: APP_TIME_ZONE,
    startMode,
    startAt,
    endMode,
    durationValue: Number(durationValue),
    durationUnit,
    endAt,
    dailyWindow,
    dailyStart,
    dailyEnd,
  };
  const schedule = computeSchedule(spec);
  const nowLabel = formatInZone(new Date().toISOString(), APP_TIME_ZONE, {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });

  const errors = useMemo(() => {
    const e: { title?: string; content?: string; store?: string; author?: string } = {};
    if (!title.trim()) e.title = 'Add a title.';
    else if (title.trim().length > TITLE_MAX) e.title = `Keep the title under ${TITLE_MAX} characters.`;
    if (!content.trim()) e.content = 'Add a message.';
    else if (content.trim().length > CONTENT_MAX) e.content = `Keep the message under ${CONTENT_MAX} characters.`;
    if (postedBy === 'store' && !storeId) e.store = 'Choose a store, or switch to "Not from a store".';
    if (postedBy === 'custom') {
      if (!authorName.trim()) e.author = 'Add the name to show.';
      else if (authorName.trim().length > 40) e.author = 'Keep the name under 40 characters.';
    }
    return e;
  }, [title, content, postedBy, storeId, authorName]);
  const hasErrors = Object.keys(errors).length > 0;

  const selectedStore = postedBy === 'store' ? stores.find((s) => String(s.id) === storeId) : undefined;
  const previewBrand = postedBy === 'store' ? (selectedStore?.brand ?? '') : authorName.trim();

  const pickFile = (kind: 'media' | 'thumbnail', file: File | null) => {
    const target = kind === 'media' ? media : thumbnail;
    if (!file) {
      target.setFile(null);
      setFileErrors((prev) => ({ ...prev, [kind]: undefined }));
      return;
    }
    const limit = kind === 'media' && mediaType === 'video' ? MAX_VIDEO_BYTES : MAX_PHOTO_BYTES;
    if (file.size > limit) {
      setFileErrors((prev) => ({
        ...prev,
        [kind]: `File is too large. The limit is ${Math.round(limit / 1024 / 1024)} MB.`,
      }));
      return;
    }
    setFileErrors((prev) => ({ ...prev, [kind]: undefined }));
    target.setFile(file);
  };

  const handleMediaTypeChange = (next: ShoutMediaType) => {
    if (next === mediaType) return;
    setMediaType(next);
    media.setFile(null);
    setFileErrors((prev) => ({ ...prev, media: undefined }));
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setPostedBy('store');
    setStoreId('');
    setAuthorName(DEFAULT_AUTHOR_NAME);
    setIsFeatured(false);
    setMediaType('photo');
    setFileErrors({});
    media.setFile(null);
    thumbnail.setFile(null);
    setStartMode('now');
    setStartAt('');
    setEndMode('duration');
    setDurationValue('1');
    setDurationUnit('days');
    setEndAt('');
    setDailyWindow(false);
    setDailyStart('16:00');
    setDailyEnd('19:00');
    setSaveError(null);
    setShowErrors(false);
  };

  const handleSave = async (target: 'draft' | 'publish') => {
    setShowErrors(true);
    setSaveError(null);
    if (hasErrors) return;

    // Recomputed now, so "right away" means the moment you press the button
    const result = computeSchedule(spec);
    if (target === 'publish') {
      if (!result.ok) {
        setSaveError(result.error);
        return;
      }
      if (!media.file) {
        setSaveError(`Add a ${mediaType} before publishing. You can still save a draft without one.`);
        return;
      }
    }
    // A draft keeps exact dates only when you picked them. "Right away" and "for 3 days" are worked
    // out when the shout is published, so a draft stores just the daily hours.
    const exact = result.ok && (target === 'publish' || startMode === 'at') ? result.value : null;
    const draftHoursOk = dailyWindow && /^\d{2}:\d{2}$/.test(dailyStart) && /^\d{2}:\d{2}$/.test(dailyEnd) && dailyStart !== dailyEnd;

    try {
      setSaving(true);

      let mediaUrl: string | null = null;
      let thumbnailUrl: string | null = null;
      if (media.file) mediaUrl = await uploadShoutFile(media.file);
      if (thumbnail.file) {
        thumbnailUrl = await uploadShoutFile(thumbnail.file);
      } else if (media.file) {
        // A photo is its own thumbnail; a video gets a frame from itself
        if (mediaType === 'photo') {
          thumbnailUrl = mediaUrl;
        } else {
          const frame = await captureVideoFrame(media.file);
          thumbnailUrl = frame ? await uploadShoutFile(frame) : null;
        }
      }

      const input: ShoutInput = {
        title: title.trim(),
        content: content.trim(),
        mediaType,
        mediaUrl,
        thumbnailUrl,
        status: target === 'draft' ? 'draft' : 'published',
        publishAt: exact?.publishAt ?? null,
        expiresAt: exact?.expiresAt ?? null,
        dailyStart: exact ? exact.dailyStart : draftHoursOk ? dailyStart : null,
        dailyEnd: exact ? exact.dailyEnd : draftHoursOk ? dailyEnd : null,
        timeZone: APP_TIME_ZONE,
        storeId: postedBy === 'store' && storeId ? Number(storeId) : null,
        authorName: postedBy === 'custom' ? authorName.trim() : null,
        isFeatured,
      };

      const shout = await createShout(input, selectedStore ?? null);
      setCreated({ shout, target, schedule: exact });
      onCreated?.(shout);
    } catch (err: unknown) {
      setSaveError(errMessage(err, 'Failed to save shout.'));
    } finally {
      setSaving(false);
    }
  };

  const startsLater = (s: ComputedSchedule | null) => !!s && Date.parse(s.publishAt) > Date.now() + 60_000;

  // ---- success -------------------------------------------------------------------
  if (created) {
    const { shout, target, schedule: done } = created;
    const heading =
      target === 'draft'
        ? 'Draft saved'
        : startsLater(done)
          ? 'Shout scheduled'
          : done?.dailyStart
            ? 'Shout is published'
            : 'Shout is live';
    return (
      <div className="mx-auto max-w-xl space-y-5 pt-6">
        <div className="space-y-3 rounded-lg border bg-card p-6 text-center">
          <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-500" />
          <div>
            <h1 className="text-lg font-semibold text-foreground">{heading}</h1>
            <p className="text-sm text-muted-foreground">
              “{shout.title}” from {shout.displayName}
            </p>
          </div>
          {target === 'draft' ? (
            <p className="text-sm text-muted-foreground">
              It is not shown in the app yet. Publish it from the shouts management page.
            </p>
          ) : (
            done && (
              <ul className="mx-auto max-w-sm space-y-1 text-left text-sm text-foreground">
                {done.windows.slice(0, PREVIEW_WINDOWS).map((w) => (
                  <li key={w.start} className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
                    {formatWindow(w, APP_TIME_ZONE)}
                  </li>
                ))}
                {done.windows.length > PREVIEW_WINDOWS && (
                  <li className="pl-5 text-xs text-muted-foreground">
                    and {done.windows.length - PREVIEW_WINDOWS} more
                  </li>
                )}
                {done.repeatsForever && <li className="pl-5 text-xs text-muted-foreground">and every day after, until you stop it</li>}
              </ul>
            )
          )}
        </div>
        <div className="flex justify-center">
          <Button
            onClick={() => {
              resetForm();
              setCreated(null);
            }}
            className="gap-2"
          >
            <Plus className="h-4 w-4" /> Create another
          </Button>
        </div>
      </div>
    );
  }

  const primaryLabel = startMode === 'at' ? 'Schedule' : 'Publish';

  // ---- form ----------------------------------------------------------------------
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">New shout</h1>
        <p className="text-sm text-muted-foreground">
          Add your content, then choose when and for how long it shows in the app.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="divide-y rounded-lg border bg-card">
          {/* Content */}
          <section className="space-y-4 p-5">
            <h2 className="text-sm font-semibold text-foreground">Content</h2>
            <Field label="Title" error={showErrors ? errors.title : undefined} hint={`${title.trim().length}/${TITLE_MAX}`}>
              <input
                type="text"
                placeholder="Weekend sale starts now"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label="Message" error={showErrors ? errors.content : undefined} hint={`${content.trim().length}/${CONTENT_MAX}`}>
              <textarea
                rows={3}
                placeholder="What should customers know?"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className={inputCls}
              />
            </Field>

            <div className="space-y-1.5">
              <span className="text-sm font-medium text-foreground">Posted by</span>
              <div>
                <Segmented
                  label="Posted by"
                  value={postedBy}
                  onChange={setPostedBy}
                  options={[
                    ['store', 'A store'],
                    ['custom', 'Not from a store'],
                  ]}
                />
              </div>
            </div>
            {postedBy === 'store' ? (
              <Field
                label="Store"
                error={showErrors ? errors.store : (storesError ?? undefined)}
                hint="If this store is switched off, its shouts leave the feed too."
              >
                <select value={storeId} onChange={(e) => setStoreId(e.target.value)} className={inputCls}>
                  <option value="">Choose a store</option>
                  {stores.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.brand}
                      {s.active ? '' : ' (off)'}
                    </option>
                  ))}
                </select>
              </Field>
            ) : (
              <Field
                label="Name shown in the feed"
                error={showErrors ? errors.author : undefined}
                hint="For announcements that are not from a store. These stay live no matter which stores are switched off."
              >
                <input
                  type="text"
                  placeholder={DEFAULT_AUTHOR_NAME}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className={inputCls}
                />
              </Field>
            )}
          </section>

          {/* Media */}
          <section className="space-y-4 p-5">
            <h2 className="text-sm font-semibold text-foreground">Media</h2>
            <Segmented
              label="Media type"
              value={mediaType}
              onChange={handleMediaTypeChange}
              options={[
                ['photo', 'Photo'],
                ['video', 'Video'],
              ]}
            />
            <div className="space-y-1.5">
              <span className="text-sm font-medium text-foreground">{mediaType === 'photo' ? 'Photo' : 'Video'}</span>
              <UploadBox
                file={media.file}
                accept={mediaType === 'photo' ? 'image/*' : 'video/*'}
                label={`Upload ${mediaType}`}
                hint={mediaType === 'photo' ? 'PNG or JPG, up to 10 MB' : 'MP4 or MOV, up to 50 MB'}
                error={fileErrors.media}
                onChange={(f) => pickFile('media', f)}
              />
            </div>
            {mediaType === 'video' && (
              <div className="space-y-1.5">
                <span className="text-sm font-medium text-foreground">Poster image</span>
                <UploadBox
                  file={thumbnail.file}
                  accept="image/*"
                  label="Upload poster image"
                  hint="PNG or JPG, up to 10 MB"
                  error={fileErrors.thumbnail}
                  onChange={(f) => pickFile('thumbnail', f)}
                />
                <p className="text-xs text-muted-foreground">
                  Optional. Shown before the video plays. If you skip it, a frame from the video is used.
                </p>
              </div>
            )}
          </section>

          {/* Schedule */}
          <section className="space-y-5 p-5">
            <div>
              <h2 className="text-sm font-semibold text-foreground">When it shows</h2>
              <p className="text-xs text-muted-foreground">
                All times are {APP_TIME_ZONE_LABEL}, whatever your own clock says. It is {nowLabel} there now.
              </p>
            </div>

            {/* Starts */}
            <div className="space-y-2">
              <span className="text-sm font-medium text-foreground">Starts</span>
              <div className="flex flex-wrap items-center gap-3">
                <Segmented
                  label="Starts"
                  value={startMode}
                  onChange={setStartMode}
                  options={[
                    ['now', 'Right away'],
                    ['at', 'On a date'],
                  ]}
                />
                {startMode === 'at' && (
                  <input
                    type="datetime-local"
                    aria-label="Start date and time"
                    value={startAt}
                    onChange={(e) => setStartAt(e.target.value)}
                    className={`${inputCls} w-auto`}
                  />
                )}
              </div>
            </div>

            {/* Stays up */}
            <div className="space-y-2">
              <span className="text-sm font-medium text-foreground">Stays up</span>
              <Segmented
                label="Stays up"
                value={endMode}
                onChange={setEndMode}
                options={[
                  ['duration', 'For a set time'],
                  ['until', 'Until a date'],
                  ['never', 'No end'],
                ]}
              />
              {endMode === 'duration' && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      step={1}
                      aria-label="Duration"
                      value={durationValue}
                      onChange={(e) => setDurationValue(e.target.value)}
                      className={`${inputCls} w-24`}
                    />
                    <select
                      aria-label="Duration unit"
                      value={durationUnit}
                      onChange={(e) => setDurationUnit(e.target.value as DurationUnit)}
                      className={`${inputCls} w-auto`}
                    >
                      <option value="hours">hours</option>
                      <option value="days">days</option>
                    </select>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {DURATION_PRESETS.map((p) => {
                      const active = Number(durationValue) === p.value && durationUnit === p.unit;
                      return (
                        <button
                          key={p.label}
                          type="button"
                          onClick={() => {
                            setDurationValue(String(p.value));
                            setDurationUnit(p.unit);
                          }}
                          aria-pressed={active}
                          className={`rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                            active ? 'border-primary bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'
                          }`}
                        >
                          {p.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {endMode === 'until' && (
                <input
                  type="datetime-local"
                  aria-label="End date and time"
                  value={endAt}
                  onChange={(e) => setEndAt(e.target.value)}
                  className={`${inputCls} w-auto`}
                />
              )}
            </div>

            {/* Daily hours */}
            <div className="space-y-2">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={dailyWindow}
                  onChange={(e) => setDailyWindow(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-input accent-primary"
                />
                <span>
                  <span className="block text-sm font-medium text-foreground">Only show during certain hours each day</span>
                  <span className="block text-xs text-muted-foreground">
                    For example a flash deal from 4 PM to 7 PM, for 3 days.
                  </span>
                </span>
              </label>
              {dailyWindow && (
                <div className="flex flex-wrap items-center gap-2 pl-7">
                  <span className="text-sm text-muted-foreground">From</span>
                  <input
                    type="time"
                    aria-label="Daily start time"
                    value={dailyStart}
                    onChange={(e) => setDailyStart(e.target.value)}
                    className={`${inputCls} w-auto`}
                  />
                  <span className="text-sm text-muted-foreground">to</span>
                  <input
                    type="time"
                    aria-label="Daily end time"
                    value={dailyEnd}
                    onChange={(e) => setDailyEnd(e.target.value)}
                    className={`${inputCls} w-auto`}
                  />
                  <span className="basis-full text-xs text-muted-foreground">
                    If the end is earlier than the start, the hours run past midnight.
                  </span>
                </div>
              )}
            </div>

            {/* What this adds up to */}
            <div
              className={`rounded-md border p-3 text-sm ${
                !schedule.ok && showErrors ? 'border-destructive/40 bg-destructive/5' : 'bg-muted/40'
              }`}
              aria-live="polite"
            >
              {schedule.ok ? (
                <div className="space-y-1.5">
                  <p className="text-foreground">
                    {startMode === 'now' ? 'Starts right away' : `Starts ${formatInZone(schedule.value.publishAt, APP_TIME_ZONE, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}`}
                    {schedule.value.expiresAt
                      ? `, ends ${formatInZone(schedule.value.expiresAt, APP_TIME_ZONE, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}`
                      : ', no end date'}
                    .
                    {schedule.value.dailyStart && schedule.value.dailyEnd && (
                      <>
                        {' '}
                        Shows only between {formatTimeOfDay(schedule.value.dailyStart)} and {formatTimeOfDay(schedule.value.dailyEnd)} each day.
                      </>
                    )}
                  </p>
                  {schedule.value.dailyStart && (
                    <ul className="space-y-0.5 text-xs text-muted-foreground">
                      {schedule.value.windows.slice(0, PREVIEW_WINDOWS).map((w) => (
                        <li key={w.start}>{formatWindow(w, APP_TIME_ZONE)}</li>
                      ))}
                      {schedule.value.windows.length > PREVIEW_WINDOWS && (
                        <li>and {schedule.value.windows.length - PREVIEW_WINDOWS} more</li>
                      )}
                      {schedule.value.repeatsForever && <li>and every day after, until you stop it</li>}
                    </ul>
                  )}
                </div>
              ) : (
                <p className={showErrors ? 'text-destructive' : 'text-muted-foreground'}>{schedule.error}</p>
              )}
            </div>

            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-input accent-primary"
              />
              <span>
                <span className="block text-sm font-medium text-foreground">Feature in feed</span>
                <span className="block text-xs text-muted-foreground">Pins this shout to the top of the app feed while it shows.</span>
              </span>
            </label>
          </section>

          {/* Actions */}
          <div className="space-y-3 bg-muted/30 px-5 py-4">
            {saveError && (
              <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-2.5 text-xs text-destructive">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" /> {saveError}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                {saving
                  ? 'Saving… uploads can take a moment.'
                  : showErrors && hasErrors
                    ? 'Fix the highlighted fields to continue.'
                    : 'A draft is saved without showing in the app.'}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => handleSave('draft')} disabled={saving}>
                  Save draft
                </Button>
                <Button onClick={() => handleSave('publish')} disabled={saving} className="gap-2">
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />} {primaryLabel}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Live preview */}
        <aside className="space-y-2 lg:sticky lg:top-6 lg:self-start">
          <h2 className="text-sm font-semibold text-foreground">Feed preview</h2>
          <FeedPreview
            brand={previewBrand}
            logo={selectedStore?.logo}
            title={title}
            content={content}
            mediaType={mediaType}
            mediaUrl={media.url}
            posterUrl={thumbnail.url}
          />
        </aside>
      </div>
    </div>
  );
}
export default Shouts;