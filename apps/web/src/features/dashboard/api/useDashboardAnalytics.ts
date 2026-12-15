'use client';

import { useQuery } from '@tanstack/react-query';
import { AnalyticsBucket, TicketAnalyticsResponse } from '@trackit/types';
import { apiClient } from '@/lib/api/client';
import { useAppSelector } from '@/lib/redux/hooks';
import { dashboardKeys } from './dashboard-keys';

export interface UseDashboardAnalyticsParams {
  from: string;
  to: string;
  bucket: AnalyticsBucket;
  timezone: string;
  enabled?: boolean;
}

export function useDashboardAnalytics(params: UseDashboardAnalyticsParams) {
  const organizationId = useAppSelector(
    (state) => state.auth.user?.organizationId,
  );

  return useQuery({
    queryKey: dashboardKeys.analytics({
      organizationId,
      from: params.from,
      to: params.to,
      bucket: params.bucket,
      timezone: params.timezone,
    }),
    queryFn: async (): Promise<TicketAnalyticsResponse> => {
      const response = await apiClient.get<{
        success: boolean;
        data: TicketAnalyticsResponse;
      }>('/tickets/analytics', {
        params: {
          from: params.from,
          to: params.to,
          bucket: params.bucket,
          timezone: params.timezone,
        },
      });
      return (
        response.data?.data ??
        (response.data as unknown as TicketAnalyticsResponse)
      );
    },
    enabled: params.enabled !== false && Boolean(organizationId),
  });
}
