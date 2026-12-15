'use client';

import * as React from 'react';
import { TicketAnalyticsResponse } from '@trackit/types';
import {
  CheckCircle2Icon,
  PercentIcon,
  TicketIcon,
  XCircleIcon,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { DASHBOARD_ANALYTICS_COPY } from '../dashboard.constants';
import { formatAnalyticsDelta } from '../utils/analytics.utils';

interface TicketMetricsCardsProps {
  kpis?: TicketAnalyticsResponse['kpis'];
  isLoading?: boolean;
}

export function TicketMetricsCards({
  kpis,
  isLoading,
}: TicketMetricsCardsProps) {
  if (isLoading || !kpis) {
    return (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="flex min-h-[148px] flex-col justify-between p-6">
            <CardHeader className="flex flex-row items-center justify-between p-0 pb-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-9 w-9 rounded-xl" />
            </CardHeader>
            <CardContent className="space-y-2 p-0">
              <Skeleton className="h-9 w-20" />
              <Skeleton className="h-3.5 w-36" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      key: 'created',
      title: DASHBOARD_ANALYTICS_COPY.KPI_CREATED_TITLE,
      value: kpis.created.current.toLocaleString(),
      delta: formatAnalyticsDelta(kpis.created.delta, '%'),
      borderClass: 'border-status-received-fg',
      iconBgClass: 'bg-status-received-bg text-status-received-fg',
      Icon: TicketIcon,
    },
    {
      key: 'completed',
      title: DASHBOARD_ANALYTICS_COPY.KPI_COMPLETED_TITLE,
      value: kpis.completed.current.toLocaleString(),
      delta: formatAnalyticsDelta(kpis.completed.delta, '%'),
      borderClass: 'border-status-ready-fg',
      iconBgClass: 'bg-status-ready-bg text-status-ready-fg',
      Icon: CheckCircle2Icon,
    },
    {
      key: 'cancelled',
      title: DASHBOARD_ANALYTICS_COPY.KPI_CANCELLED_TITLE,
      value: kpis.cancelled.current.toLocaleString(),
      delta: formatAnalyticsDelta(kpis.cancelled.delta, '%'),
      borderClass: 'border-destructive',
      iconBgClass: 'bg-status-cancelled-bg text-status-cancelled-fg',
      Icon: XCircleIcon,
    },
    {
      key: 'completionRate',
      title: DASHBOARD_ANALYTICS_COPY.KPI_COMPLETION_RATE_TITLE,
      value: `${kpis.completionRate.current}%`,
      delta: formatAnalyticsDelta(kpis.completionRate.deltaPoints, 'pp'),
      subtitle: DASHBOARD_ANALYTICS_COPY.KPI_COMPLETION_RATE_DESC,
      borderClass: 'border-status-progress-fg',
      iconBgClass: 'bg-status-progress-bg text-status-progress-fg',
      Icon: PercentIcon,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
      {cards.map((card) => {
        const Icon = card.Icon;
        return (
          <Card
            key={card.key}
            className={cn(
              card.borderClass,
              'flex min-h-[148px] flex-col justify-between p-6',
            )}
          >
            <CardHeader className="flex flex-row items-center justify-between p-0 pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={cn('rounded-xl p-2.5', card.iconBgClass)}>
                <Icon className="size-5" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="text-3xl font-extrabold tracking-tight text-foreground lg:text-4xl">
                {card.value}
              </div>
              <p
                className={cn(
                  'mt-2 text-xs font-medium',
                  card.delta.tone === 'positive' && 'text-success',
                  card.delta.tone === 'negative' && 'text-destructive',
                  card.delta.tone === 'neutral' && 'text-muted-foreground',
                )}
              >
                {card.delta.text}
              </p>
              {card.subtitle ? (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {card.subtitle}
                </p>
              ) : null}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
