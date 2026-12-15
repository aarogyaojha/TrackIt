import { HttpStatus } from '@nestjs/common';
import {
  AnalyticsBucket,
  AnalyticsCompletionRateMetric,
  AnalyticsKpiMetric,
} from '@trackit/types';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode } from '../../constants';
import {
  ANALYTICS_AUTO_WEEK_THRESHOLD_DAYS,
  ANALYTICS_DEFAULT_RANGE_DAYS,
  ANALYTICS_DEFAULT_TIMEZONE,
  ANALYTICS_MAX_BUCKETS,
  ANALYTICS_MAX_RANGE_DAYS,
  ANALYTICS_VALIDATION_MESSAGES,
} from './ticket.constants';

const MS_PER_DAY = 86_400_000;

export interface ResolvedAnalyticsRange {
  from: string;
  to: string;
  previousFrom: string;
  previousTo: string;
  bucket: AnalyticsBucket;
  timezone: string;
  startUtc: Date;
  endExclusiveUtc: Date;
  prevStartUtc: Date;
  bucketStarts: string[];
}

function getDatePartsInTimezone(
  date: Date,
  timezone: string,
): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
} {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const parts = formatter.formatToParts(date);
  const map: Record<string, number> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = Number(part.value);
    }
  }
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour: map.hour,
    minute: map.minute,
    second: map.second,
  };
}

export function assertValidTimezone(timezone: string): string {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: timezone });
    return timezone;
  } catch {
    throw new AppException(
      HttpStatus.BAD_REQUEST,
      ErrorCode.VALIDATION_ERROR,
      ANALYTICS_VALIDATION_MESSAGES.INVALID_TIMEZONE,
    );
  }
}

export function parseLocalDate(dateStr: string): {
  year: number;
  month: number;
  day: number;
} {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) {
    throw new AppException(
      HttpStatus.BAD_REQUEST,
      ErrorCode.VALIDATION_ERROR,
      ANALYTICS_VALIDATION_MESSAGES.INVALID_DATE_FORMAT,
    );
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (
    utc.getUTCFullYear() !== year ||
    utc.getUTCMonth() !== month - 1 ||
    utc.getUTCDate() !== day
  ) {
    throw new AppException(
      HttpStatus.BAD_REQUEST,
      ErrorCode.VALIDATION_ERROR,
      ANALYTICS_VALIDATION_MESSAGES.INVALID_DATE_VALUE,
    );
  }
  return { year, month, day };
}

export function formatDateInTimezone(date: Date, timezone: string): string {
  const parts = getDatePartsInTimezone(date, timezone);
  return `${String(parts.year).padStart(4, '0')}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
}

export function addDaysToLocalDate(dateStr: string, days: number): string {
  const { year, month, day } = parseLocalDate(dateStr);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return `${String(utc.getUTCFullYear()).padStart(4, '0')}-${String(utc.getUTCMonth() + 1).padStart(2, '0')}-${String(utc.getUTCDate()).padStart(2, '0')}`;
}

export function diffDaysLocal(fromStr: string, toStr: string): number {
  const from = parseLocalDate(fromStr);
  const to = parseLocalDate(toStr);
  const fromMs = Date.UTC(from.year, from.month - 1, from.day);
  const toMs = Date.UTC(to.year, to.month - 1, to.day);
  return Math.round((toMs - fromMs) / MS_PER_DAY);
}

export function zonedMidnightToUtc(dateStr: string, timezone: string): Date {
  const { year, month, day } = parseLocalDate(dateStr);
  const guess = Date.UTC(year, month - 1, day, 0, 0, 0, 0);

  const p1 = getDatePartsInTimezone(new Date(guess), timezone);
  const wall1 = Date.UTC(
    p1.year,
    p1.month - 1,
    p1.day,
    p1.hour,
    p1.minute,
    p1.second,
    0,
  );
  const utc1 = guess - (wall1 - guess);

  const p2 = getDatePartsInTimezone(new Date(utc1), timezone);
  const wall2 = Date.UTC(
    p2.year,
    p2.month - 1,
    p2.day,
    p2.hour,
    p2.minute,
    p2.second,
    0,
  );
  const utc2 = utc1 - (wall2 - guess);

  return new Date(utc2);
}

export function getBucketStartLocal(
  dateStr: string,
  bucket: AnalyticsBucket,
): string {
  if (bucket === 'day') {
    return dateStr;
  }
  const { year, month, day } = parseLocalDate(dateStr);
  const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay(); // 0 = Sunday
  return addDaysToLocalDate(dateStr, -dayOfWeek);
}

export function generateBucketStarts(
  fromStr: string,
  toStr: string,
  bucket: AnalyticsBucket,
): string[] {
  const start = getBucketStartLocal(fromStr, bucket);
  const end = getBucketStartLocal(toStr, bucket);
  const stepDays = bucket === 'week' ? 7 : 1;

  const buckets: string[] = [];
  let cursor = start;
  while (cursor <= end) {
    buckets.push(cursor);
    if (buckets.length > ANALYTICS_MAX_BUCKETS) {
      throw new AppException(
        HttpStatus.BAD_REQUEST,
        ErrorCode.VALIDATION_ERROR,
        ANALYTICS_VALIDATION_MESSAGES.RANGE_TOO_LARGE,
      );
    }
    cursor = addDaysToLocalDate(cursor, stepDays);
  }
  return buckets;
}

export function resolveAnalyticsRange(
  params: {
    from?: string;
    to?: string;
    bucket?: AnalyticsBucket;
    timezone?: string;
  },
  now: Date = new Date(),
): ResolvedAnalyticsRange {
  const timezone = assertValidTimezone(
    params.timezone?.trim() || ANALYTICS_DEFAULT_TIMEZONE,
  );
  const todayLocal = formatDateInTimezone(now, timezone);

  const to = params.to ?? todayLocal;
  parseLocalDate(to);

  const from =
    params.from ?? addDaysToLocalDate(to, -(ANALYTICS_DEFAULT_RANGE_DAYS - 1));
  parseLocalDate(from);

  const dayDiff = diffDaysLocal(from, to);
  if (dayDiff < 0) {
    throw new AppException(
      HttpStatus.BAD_REQUEST,
      ErrorCode.VALIDATION_ERROR,
      ANALYTICS_VALIDATION_MESSAGES.INVALID_RANGE_ORDER,
    );
  }

  const totalDays = dayDiff + 1;
  if (totalDays > ANALYTICS_MAX_RANGE_DAYS) {
    throw new AppException(
      HttpStatus.BAD_REQUEST,
      ErrorCode.VALIDATION_ERROR,
      ANALYTICS_VALIDATION_MESSAGES.RANGE_TOO_LARGE,
    );
  }

  const bucket: AnalyticsBucket =
    params.bucket ??
    (totalDays > ANALYTICS_AUTO_WEEK_THRESHOLD_DAYS ? 'week' : 'day');

  const previousTo = addDaysToLocalDate(from, -1);
  const previousFrom = addDaysToLocalDate(from, -totalDays);

  const startUtc = zonedMidnightToUtc(from, timezone);
  const endExclusiveUtc = zonedMidnightToUtc(
    addDaysToLocalDate(to, 1),
    timezone,
  );
  const prevStartUtc = zonedMidnightToUtc(previousFrom, timezone);
  const bucketStarts = generateBucketStarts(from, to, bucket);

  return {
    from,
    to,
    previousFrom,
    previousTo,
    bucket,
    timezone,
    startUtc,
    endExclusiveUtc,
    prevStartUtc,
    bucketStarts,
  };
}

export function computeKpiMetric(
  current: number,
  previous: number,
): AnalyticsKpiMetric {
  if (previous === 0) {
    return { current, previous, delta: null };
  }
  const delta = Math.round(((current - previous) / previous) * 1000) / 10;
  return { current, previous, delta };
}

export function computeCompletionRateMetric(
  currentCohortCompleted: number,
  currentCreated: number,
  previousCohortCompleted: number,
  previousCreated: number,
): AnalyticsCompletionRateMetric {
  const current =
    currentCreated === 0
      ? 0
      : Math.round((currentCohortCompleted / currentCreated) * 1000) / 10;
  const previous =
    previousCreated === 0
      ? 0
      : Math.round((previousCohortCompleted / previousCreated) * 1000) / 10;

  return {
    current,
    previous,
    deltaPoints:
      previousCreated === 0 ? null : Math.round((current - previous) * 10) / 10,
  };
}
