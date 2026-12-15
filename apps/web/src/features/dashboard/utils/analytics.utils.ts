import { AnalyticsBucket } from '@trackit/types';

export type AnalyticsRangePreset =
  | 'today'
  | '7d'
  | '30d'
  | '90d'
  | 'this-month'
  | 'last-month'
  | 'custom';

export const ANALYTICS_DEFAULT_TIMEZONE = 'Asia/Kathmandu';
export const ANALYTICS_DEFAULT_PRESET = '30d' as const;
export const ANALYTICS_MAX_RANGE_DAYS = 366;
export const ANALYTICS_WEEK_THRESHOLD_DAYS = 60;
const MS_PER_DAY = 86_400_000;

export interface ResolvedDateRange {
  preset: AnalyticsRangePreset;
  from: string;
  to: string;
  previousFrom: string;
  previousTo: string;
  bucket: AnalyticsBucket;
  timezone: string;
  totalDays: number;
}

const VALID_PRESETS = new Set<AnalyticsRangePreset>([
  'today',
  '7d',
  '30d',
  '90d',
  'this-month',
  'last-month',
  'custom',
]);

export function parseAnalyticsRangePreset(
  raw: string | null | undefined,
): AnalyticsRangePreset {
  if (raw && VALID_PRESETS.has(raw as AnalyticsRangePreset)) {
    return raw as AnalyticsRangePreset;
  }
  return ANALYTICS_DEFAULT_PRESET;
}

export function formatDateInTimezone(
  date: Date,
  timezone: string = ANALYTICS_DEFAULT_TIMEZONE,
): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = part.value;
    }
  }
  return `${map.year}-${map.month}-${map.day}`;
}

export function isValidLocalDate(dateStr: string | null | undefined): dateStr is string {
  if (!dateStr) return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

export function addDaysLocal(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return `${String(utc.getUTCFullYear()).padStart(4, '0')}-${String(utc.getUTCMonth() + 1).padStart(2, '0')}-${String(utc.getUTCDate()).padStart(2, '0')}`;
}

export function diffDaysLocal(fromStr: string, toStr: string): number {
  const [fy, fm, fd] = fromStr.split('-').map(Number);
  const [ty, tm, td] = toStr.split('-').map(Number);
  const fromMs = Date.UTC(fy, fm - 1, fd);
  const toMs = Date.UTC(ty, tm - 1, td);
  return Math.round((toMs - fromMs) / MS_PER_DAY);
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function resolvePresetBounds(
  preset: Exclude<AnalyticsRangePreset, 'custom'>,
  todayLocal: string,
): { from: string; to: string } {
  const [year, month] = todayLocal.split('-').map(Number);

  switch (preset) {
    case 'today':
      return { from: todayLocal, to: todayLocal };
    case '7d':
      return { from: addDaysLocal(todayLocal, -6), to: todayLocal };
    case '30d':
      return { from: addDaysLocal(todayLocal, -29), to: todayLocal };
    case '90d':
      return { from: addDaysLocal(todayLocal, -89), to: todayLocal };
    case 'this-month':
      return {
        from: `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-01`,
        to: todayLocal,
      };
    case 'last-month': {
      const prevYear = month === 1 ? year - 1 : year;
      const prevMonth = month === 1 ? 12 : month - 1;
      const lastDay = daysInMonth(prevYear, prevMonth);
      const ym = `${String(prevYear).padStart(4, '0')}-${String(prevMonth).padStart(2, '0')}`;
      return {
        from: `${ym}-01`,
        to: `${ym}-${String(lastDay).padStart(2, '0')}`,
      };
    }
  }
}

export function validateCustomDateRange(
  rawFrom: string | null | undefined,
  rawTo: string | null | undefined,
  todayLocal: string,
): { ok: true; from: string; to: string } | { ok: false; error: string } {
  if (!isValidLocalDate(rawFrom) || !isValidLocalDate(rawTo)) {
    return { ok: false, error: 'Please select valid start and end dates.' };
  }

  let from = rawFrom > todayLocal ? todayLocal : rawFrom;
  let to = rawTo > todayLocal ? todayLocal : rawTo;

  if (from > to) {
    [from, to] = [to, from];
  }

  const totalDays = diffDaysLocal(from, to) + 1;
  if (totalDays > ANALYTICS_MAX_RANGE_DAYS) {
    return {
      ok: false,
      error: `Date range cannot exceed ${ANALYTICS_MAX_RANGE_DAYS} days.`,
    };
  }

  return { ok: true, from, to };
}

export function resolveDateRangeFromUrl(
  params: {
    range?: string | null;
    from?: string | null;
    to?: string | null;
  },
  timezone: string = ANALYTICS_DEFAULT_TIMEZONE,
  now: Date = new Date(),
): ResolvedDateRange {
  const todayLocal = formatDateInTimezone(now, timezone);
  let preset = parseAnalyticsRangePreset(params.range);
  let bounds: { from: string; to: string };

  if (preset === 'custom') {
    const validated = validateCustomDateRange(
      params.from,
      params.to,
      todayLocal,
    );
    if (validated.ok) {
      bounds = { from: validated.from, to: validated.to };
    } else {
      preset = ANALYTICS_DEFAULT_PRESET;
      bounds = resolvePresetBounds(ANALYTICS_DEFAULT_PRESET, todayLocal);
    }
  } else {
    bounds = resolvePresetBounds(
      preset as Exclude<AnalyticsRangePreset, 'custom'>,
      todayLocal,
    );
  }

  const totalDays = diffDaysLocal(bounds.from, bounds.to) + 1;
  const previousTo = addDaysLocal(bounds.from, -1);
  const previousFrom = addDaysLocal(bounds.from, -totalDays);
  const bucket: AnalyticsBucket =
    totalDays > ANALYTICS_WEEK_THRESHOLD_DAYS ? 'week' : 'day';

  return {
    preset,
    from: bounds.from,
    to: bounds.to,
    previousFrom,
    previousTo,
    bucket,
    timezone,
    totalDays,
  };
}

export function resolveAnalyticsQueryFromPreset(
  preset: Exclude<AnalyticsRangePreset, 'custom'>,
  timezone: string = ANALYTICS_DEFAULT_TIMEZONE,
  now: Date = new Date(),
): {
  from: string;
  to: string;
  bucket: AnalyticsBucket;
  timezone: string;
} {
  const resolved = resolveDateRangeFromUrl({ range: preset }, timezone, now);
  return {
    from: resolved.from,
    to: resolved.to,
    bucket: resolved.bucket,
    timezone: resolved.timezone,
  };
}

export function localDateToCalendarDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function calendarDateToLocalDate(date: Date): string {
  return `${String(date.getFullYear()).padStart(4, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function formatDateRangeDisplay(fromStr: string, toStr: string): string {
  const [fy] = fromStr.split('-').map(Number);
  const [ty] = toStr.split('-').map(Number);

  const fmtShort = (d: string) => {
    const [y, m, day] = d.split('-').map(Number);
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      month: 'short',
      day: 'numeric',
    }).format(new Date(Date.UTC(y, m - 1, day)));
  };

  const fmtWithYear = (d: string) => {
    const [y, m, day] = d.split('-').map(Number);
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(Date.UTC(y, m - 1, day)));
  };

  if (fromStr === toStr) {
    return fmtWithYear(toStr);
  }
  if (fy === ty) {
    return `${fmtShort(fromStr)} to ${fmtWithYear(toStr)}`;
  }
  return `${fmtWithYear(fromStr)} to ${fmtWithYear(toStr)}`;
}

export function formatComparisonRangeDisplay(
  previousFrom: string,
  previousTo: string,
): string {
  const [pfy] = previousFrom.split('-').map(Number);
  const [pty] = previousTo.split('-').map(Number);

  const fmtShort = (d: string) => {
    const [y, m, day] = d.split('-').map(Number);
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'UTC',
      month: 'short',
      day: 'numeric',
    }).format(new Date(Date.UTC(y, m - 1, day)));
  };

  if (previousFrom === previousTo) {
    return `vs ${fmtShort(previousFrom)}`;
  }
  if (pfy === pty) {
    return `vs ${fmtShort(previousFrom)} to ${fmtShort(previousTo)}`;
  }
  return `vs ${fmtShort(previousFrom)} ${pfy} to ${fmtShort(previousTo)} ${pty}`;
}

export function formatAnalyticsBucketLabel(
  bucketStart: string,
  bucket: AnalyticsBucket,
): string {
  const [year, month, day] = bucketStart.split('-').map(Number);
  if (!year || !month || !day) {
    return bucketStart;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
  }).format(date);
  return bucket === 'week' ? `Wk ${formatted}` : formatted;
}

export function formatAnalyticsDelta(
  delta: number | null | undefined,
  unit: '%' | 'pp' = '%',
): {
  text: string;
  tone: 'positive' | 'negative' | 'neutral';
} {
  if (delta === null || delta === undefined) {
    return { text: 'No prior period data', tone: 'neutral' };
  }
  if (delta === 0) {
    return { text: `0${unit} vs prior period`, tone: 'neutral' };
  }
  const sign = delta > 0 ? '+' : '';
  return {
    text: `${sign}${delta}${unit} vs prior period`,
    tone: delta > 0 ? 'positive' : 'negative',
  };
}
