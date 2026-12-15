import {
  formatAnalyticsDelta,
  parseAnalyticsRangePreset,
  resolveAnalyticsQueryFromPreset,
} from './analytics.utils';

describe('analytics.utils', () => {
  it('parses URL range presets and defaults invalid values to 30d', () => {
    expect(parseAnalyticsRangePreset('7d')).toBe('7d');
    expect(parseAnalyticsRangePreset('30d')).toBe('30d');
    expect(parseAnalyticsRangePreset('90d')).toBe('90d');
    expect(parseAnalyticsRangePreset('365d')).toBe('30d');
    expect(parseAnalyticsRangePreset(null)).toBe('30d');
    expect(parseAnalyticsRangePreset(undefined)).toBe('30d');
  });

  it('resolves date range and bucket in Asia/Kathmandu', () => {
    // 2026-12-14T19:00:00Z is 2026-12-15 00:45:00 in Asia/Kathmandu
    const now = new Date('2026-12-14T19:00:00.000Z');

    expect(resolveAnalyticsQueryFromPreset('7d', 'Asia/Kathmandu', now)).toEqual({
      from: '2026-12-09',
      to: '2026-12-15',
      bucket: 'day',
      timezone: 'Asia/Kathmandu',
    });

    expect(resolveAnalyticsQueryFromPreset('90d', 'Asia/Kathmandu', now)).toEqual({
      from: '2026-09-17',
      to: '2026-12-15',
      bucket: 'week',
      timezone: 'Asia/Kathmandu',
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
