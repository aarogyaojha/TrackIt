import { dashboardKeys } from './dashboard-keys';

describe('dashboardKeys', () => {
  it('scopes analytics query keys by organizationId, range, bucket, and timezone', () => {
    const key1 = dashboardKeys.analytics({
      organizationId: 'org-1',
      from: '2026-11-16',
      to: '2026-12-15',
      bucket: 'day',
      timezone: 'Asia/Kathmandu',
    });
    const key2 = dashboardKeys.analytics({
      organizationId: 'org-2',
      from: '2026-11-16',
      to: '2026-12-15',
      bucket: 'day',
      timezone: 'Asia/Kathmandu',
    });
    const key3 = dashboardKeys.analytics({
      organizationId: 'org-1',
      from: '2026-09-17',
      to: '2026-12-15',
      bucket: 'week',
      timezone: 'Asia/Kathmandu',
    });

    expect(key1).toEqual([
      'dashboard',
      'analytics',
      'org-1',
      '2026-11-16',
      '2026-12-15',
      'day',
      'Asia/Kathmandu',
    ]);
    expect(key1).not.toEqual(key2);
    expect(key1).not.toEqual(key3);
  });
});
