import { AnalyticsBucket } from '@trackit/types';

export type AnalyticsRangePreset = '7d' | '30d' | '90d';

export const ANALYTICS_DEFAULT_TIMEZONE = 'Asia/Kathmandu';
export const ANALYTICS_DEFAULT_PRESET: AnalyticsRangePreset = '30d';

const PRESET_CONFIG: Record<
  AnalyticsRangePreset,
  { days: number; bucket: AnalyticsBucket }
> = {
  '7d': { days: 7, bucket: 'day' },
  '30d': { days: 30, bucket: 'day' },
  '90d': { days: 90, bucket: 'week' },
};

export function parseAnalyticsRangePreset(
  raw: string | null | undefined,
): AnalyticsRangePreset {
  if (raw === '7d' || raw === '30d' || raw === '90d') {
    return raw;
  }
  return ANALYTICS_DEFAULT_PRESET;
}

function formatDateInTimezone(date: Date, timezone: string): string {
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

function addDaysLocal(dateStr: string, days: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return `${String(utc.getUTCFullYear()).padStart(4, '0')}-${String(utc.getUTCMonth() + 1).padStart(2, '0')}-${String(utc.getUTCDate()).padStart(2, '0')}`;
}

export function resolveAnalyticsQueryFromPreset(
  preset: AnalyticsRangePreset,
  timezone: string = ANALYTICS_DEFAULT_TIMEZONE,
  now: Date = new Date(),
): {
  from: string;
  to: string;
  bucket: AnalyticsBucket;
  timezone: string;
} {
  const config = PRESET_CONFIG[preset];
  const to = formatDateInTimezone(now, timezone);
  const from = addDaysLocal(to, -(config.days - 1));
  return {
    from,
    to,
    bucket: config.bucket,
    timezone,
  };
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
