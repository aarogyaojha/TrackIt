import {
  formatAnalyticsDelta,
  parseAnalyticsRangePreset,
  resolveDateRangeFromUrl,
  validateCustomDateRange,
} from './analytics.utils';

describe('analytics.utils', () => {
  it('parses URL range presets and defaults invalid values to 30d', () => {
    expect(parseAnalyticsRangePreset('today')).toBe('today');
    expect(parseAnalyticsRangePreset('7d')).toBe('7d');
    expect(parseAnalyticsRangePreset('30d')).toBe('30d');
    expect(parseAnalyticsRangePreset('90d')).toBe('90d');
    expect(parseAnalyticsRangePreset('this-month')).toBe('this-month');
    expect(parseAnalyticsRangePreset('last-month')).toBe('last-month');
    expect(parseAnalyticsRangePreset('custom')).toBe('custom');
    expect(parseAnalyticsRangePreset('invalid')).toBe('30d');
    expect(parseAnalyticsRangePreset(null)).toBe('30d');
  });

  it('resolves today, 7d, 30d, and 90d in Asia/Kathmandu', () => {
    // 2026-12-14T19:00:00Z is 2026-12-15 00:45:00 in Asia/Kathmandu
    const now = new Date('2026-12-14T19:00:00.000Z');

    expect(resolveDateRangeFromUrl({ range: 'today' }, 'Asia/Kathmandu', now)).toMatchObject({
      preset: 'today',
      from: '2026-12-15',
      to: '2026-12-15',
      previousFrom: '2026-12-14',
      previousTo: '2026-12-14',
      bucket: 'day',
      totalDays: 1,
    });

    expect(resolveDateRangeFromUrl({ range: '7d' }, 'Asia/Kathmandu', now)).toMatchObject({
      preset: '7d',
      from: '2026-12-09',
      to: '2026-12-15',
      previousFrom: '2026-12-02',
      previousTo: '2026-12-08',
      bucket: 'day',
      totalDays: 7,
    });

    expect(resolveDateRangeFromUrl({ range: '90d' }, 'Asia/Kathmandu', now)).toMatchObject({
      preset: '90d',
      from: '2026-09-17',
      to: '2026-12-15',
      previousFrom: '2026-06-19',
      previousTo: '2026-09-16',
      bucket: 'week',
      totalDays: 90,
    });
  });

  it('handles this-month and last-month across year boundaries and leap years', () => {
    // Jan 10, 2026 in Kathmandu -> last-month is Dec 1..31, 2025
    const janNow = new Date('2026-01-10T06:00:00.000Z');
    expect(resolveDateRangeFromUrl({ range: 'last-month' }, 'Asia/Kathmandu', janNow)).toMatchObject({
      from: '2025-12-01',
      to: '2025-12-31',
      totalDays: 31,
      bucket: 'day',
    });

    // Mar 10, 2024 (leap year) -> last-month is Feb 1..29, 2024
    const marLeapNow = new Date('2024-03-10T06:00:00.000Z');
    expect(resolveDateRangeFromUrl({ range: 'last-month' }, 'Asia/Kathmandu', marLeapNow)).toMatchObject({
      from: '2024-02-01',
      to: '2024-02-29',
      totalDays: 29,
    });

    // Mar 10, 2025 (non-leap year) -> last-month is Feb 1..28, 2025
    const marNonLeapNow = new Date('2025-03-10T06:00:00.000Z');
    expect(resolveDateRangeFromUrl({ range: 'last-month' }, 'Asia/Kathmandu', marNonLeapNow)).toMatchObject({
      from: '2025-02-01',
      to: '2025-02-28',
      totalDays: 28,
    });

    expect(resolveDateRangeFromUrl({ range: 'this-month' }, 'Asia/Kathmandu', janNow)).toMatchObject({
      from: '2026-01-01',
      to: '2026-01-10',
      totalDays: 10,
    });
  });

  it('validates custom ranges: clamps future dates, swaps from > to, rejects > 366 days and invalid calendar dates', () => {
    const today = '2026-12-15';

    // Future date clamped to today
    expect(validateCustomDateRange('2026-12-01', '2026-12-25', today)).toEqual({
      ok: true,
      from: '2026-12-01',
      to: '2026-12-15',
    });

    // Swaps when from > to
    expect(validateCustomDateRange('2026-12-10', '2026-12-01', today)).toEqual({
      ok: true,
      from: '2026-12-01',
      to: '2026-12-10',
    });

    // Rejects > 366 days
    const tooLong = validateCustomDateRange('2025-12-01', '2026-12-15', today);
    expect(tooLong.ok).toBe(false);

    // Rejects invalid calendar date (Feb 29 on non-leap year)
    const badLeap = validateCustomDateRange('2025-02-29', '2025-03-05', today);
    expect(badLeap.ok).toBe(false);

    // URL resolver falls back to 30d when custom range exceeds 366 days
    const now = new Date('2026-12-15T06:00:00.000Z');
    expect(
      resolveDateRangeFromUrl(
        { range: 'custom', from: '2025-01-01', to: '2026-12-15' },
        'Asia/Kathmandu',
        now,
      ),
    ).toMatchObject({
      preset: '30d',
      from: '2026-11-16',
      to: '2026-12-15',
    });
  });

  it('formats KPI deltas including null previous values', () => {
    expect(formatAnalyticsDelta(null, '%')).toEqual({
      text: 'No prior period data',
      tone: 'neutral',
    });
    expect(formatAnalyticsDelta(12.5, '%')).toEqual({
      text: '+12.5% vs prior period',
      tone: 'positive',
    });
    expect(formatAnalyticsDelta(-3.2, 'pp')).toEqual({
      text: '-3.2pp vs prior period',
      tone: 'negative',
    });
  });
});
