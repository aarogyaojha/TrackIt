import {
  assertAnalyticsSeedSafety,
  extractTargetInfo,
  parseSeedAnalyticsArgs,
} from './seed-analytics';

describe('seed-analytics safety guards', () => {
  it('masks credentials in MongoDB URI and extracts database name', () => {
    const info = extractTargetInfo(
      'mongodb+srv://myuser:secretpass@cluster0.example.mongodb.net/trackit_dev?retryWrites=true',
    );
    expect(info.maskedHost).toBe(
      'mongodb+srv://***@cluster0.example.mongodb.net',
    );
    expect(info.dbName).toBe('trackit_dev');
  });

  it('refuses to run when allowlist env var is missing or db is not in allowlist', () => {
    expect(() =>
      assertAnalyticsSeedSafety({
        args: { confirm: true, dryRun: false, cleanup: false },
        dbName: 'trackit_dev',
        allowlistRaw: undefined,
        orgSlug: 'demo-shop',
      }),
    ).toThrow(/ANALYTICS_SEED_DB_ALLOWLIST/);

    expect(() =>
      assertAnalyticsSeedSafety({
        args: { confirm: true, dryRun: false, cleanup: false },
        dbName: 'trackit_prod',
        allowlistRaw: 'trackit_dev,trackit_staging',
        orgSlug: 'demo-shop',
      }),
    ).toThrow(/not in ANALYTICS_SEED_DB_ALLOWLIST/);
  });

  it('refuses to run for non-demo organizations or without --confirm when not dry-run', () => {
    expect(() =>
      assertAnalyticsSeedSafety({
        args: { confirm: true, dryRun: false, cleanup: false },
        dbName: 'trackit_dev',
        allowlistRaw: 'trackit_dev',
        orgSlug: 'other-org',
      }),
    ).toThrow(/demo-shop/);

    expect(() =>
      assertAnalyticsSeedSafety({
        args: { confirm: false, dryRun: false, cleanup: false },
        dbName: 'trackit_dev',
        allowlistRaw: 'trackit_dev',
        orgSlug: 'demo-shop',
      }),
    ).toThrow(/--confirm/);

    expect(() =>
      assertAnalyticsSeedSafety({
        args: { confirm: false, dryRun: true, cleanup: false },
        dbName: 'trackit_dev',
        allowlistRaw: 'trackit_dev',
        orgSlug: 'demo-shop',
      }),
    ).not.toThrow();
  });

  it('parses CLI flags', () => {
    expect(parseSeedAnalyticsArgs(['--confirm', '--cleanup'])).toEqual({
      confirm: true,
      dryRun: false,
      cleanup: true,
    });
  });
});
