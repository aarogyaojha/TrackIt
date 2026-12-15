import { AnalyticsBucket } from '@trackit/types';

export interface DashboardAnalyticsKeyParams {
  organizationId: string | null | undefined;
  from: string;
  to: string;
  bucket: AnalyticsBucket;
  timezone: string;
}

export const dashboardKeys = {
  all: ['dashboard'] as const,
  stats: () => [...dashboardKeys.all, 'stats'] as const,
  analytics: (params: DashboardAnalyticsKeyParams) =>
    [
      ...dashboardKeys.all,
      'analytics',
      params.organizationId ?? 'unknown',
      params.from,
      params.to,
      params.bucket,
      params.timezone,
    ] as const,
};

