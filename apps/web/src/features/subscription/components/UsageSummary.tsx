'use client';

import * as React from 'react';
import { PlanTier } from '@trackit/types';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Progress,
  ProgressLabel,
} from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useSubscriptionUsage } from '../api/useSubscriptionUsage';
import { SUBSCRIPTION_COPY } from '../subscription.constants';
import { DASHBOARD_ANALYTICS_COPY } from '@/features/dashboard/dashboard.constants';

export function UsageSummary() {
  const { data: subscription, isPending, isError } = useSubscriptionUsage();

  if (isPending) {
    return (
      <Card className="shadow-xs">
        <CardHeader className="border-b p-6 pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-16 rounded-full" />
            </div>
          </div>
          <Skeleton className="mt-1.5 h-4 w-64" />
        </CardHeader>
        <CardContent className="p-6 pt-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="space-y-3 rounded-xl border border-border p-4"
              >
                <div className="flex items-center justify-between">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-14" />
                </div>
                <Skeleton className="h-2.5 w-full rounded-full" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isError || !subscription) {
    return null;
  }

  const { planTier, limits, usage } = subscription;

  const metrics = [
    {
      id: 'activeTickets',
      label: SUBSCRIPTION_COPY.ACTIVE_TICKETS_LABEL,
      usage: usage.activeTickets ?? 0,
      limit: limits.maxActiveTickets,
    },
    {
      id: 'staffUsers',
      label: SUBSCRIPTION_COPY.STAFF_USERS_LABEL,
      usage: usage.staffUsers ?? 0,
      limit: limits.maxStaffUsers,
    },
    {
      id: 'ticketsThisMonth',
      label: SUBSCRIPTION_COPY.TICKETS_THIS_MONTH_LABEL,
      usage: usage.ticketsThisMonth ?? 0,
      limit: limits.maxTicketsPerMonth,
    },
    {
      id: 'workflows',
      label: SUBSCRIPTION_COPY.WORKFLOWS_LABEL,
      usage: usage.workflows ?? 0,
      limit: limits.maxWorkflows,
    },
  ];

  const getTierBadgeVariant = (tier: PlanTier) => {
    switch (tier) {
      case PlanTier.PRO:
        return 'success';
      case PlanTier.BASIC:
        return 'default';
      case PlanTier.FREE:
      default:
        return 'secondary';
    }
  };

  return (
    <Card className="shadow-xs">
      <CardHeader className="p-6 pb-5 border-b">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardTitle className="text-xl font-semibold">
              {SUBSCRIPTION_COPY.SECTION_TITLE}
            </CardTitle>
            <Badge variant="outline" className="text-xs">
              {DASHBOARD_ANALYTICS_COPY.SCOPE_BADGE_CURRENT}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {SUBSCRIPTION_COPY.CURRENT_PLAN}:
            </span>
            <Badge variant={getTierBadgeVariant(planTier)} className="text-xs px-2.5 py-1">
              {planTier}
            </Badge>
          </div>
        </div>
        <CardDescription className="mt-1.5 text-sm">
          {SUBSCRIPTION_COPY.SECTION_DESCRIPTION}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 p-6 pt-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {metrics.map((metric) => {
            const hasLimit = typeof metric.limit === 'number' && metric.limit > 0;
            const percentage = hasLimit
              ? Math.round((metric.usage / metric.limit) * 100)
              : 0;
            const barPercentage = Math.min(100, percentage);
            const isApproachingLimit = hasLimit && percentage >= 80 && percentage < 100;
            const isLimitReached = hasLimit && percentage === 100;
            const isOverLimit = hasLimit && percentage > 100;
            const warningText = isApproachingLimit
              ? SUBSCRIPTION_COPY.LIMIT_WARNING
              : isLimitReached
                ? SUBSCRIPTION_COPY.LIMIT_EXCEEDED
                : isOverLimit
                  ? `${SUBSCRIPTION_COPY.OVER_LIMIT_BY} ${metric.usage - metric.limit}`
                  : null;

            const valueText = hasLimit
              ? `${metric.usage} / ${metric.limit}`
              : `${metric.usage} (${SUBSCRIPTION_COPY.UNLIMITED})`;

            return (
              <div
                key={metric.id}
                className="rounded-2xl border border-border bg-muted/20 p-5 space-y-4 min-w-0"
              >
                <Progress
                  value={barPercentage}
                  className={
                    isOverLimit
                      ? '[&_[data-slot=progress-indicator]]:bg-destructive'
                      : isApproachingLimit || isLimitReached
                        ? '[&_[data-slot=progress-indicator]]:bg-warning'
                        : ''
                  }
                >
                  <div className="flex items-center justify-between gap-2 w-full min-w-0">
                    <ProgressLabel className="text-xs font-medium text-foreground truncate">
                      {metric.label}
                    </ProgressLabel>
                    <span className="text-xs font-semibold tabular-nums text-muted-foreground shrink-0 whitespace-nowrap">
                      {valueText}
                    </span>
                  </div>
                </Progress>

                {warningText && (
                  <p className={`text-xs font-medium ${isOverLimit ? 'text-destructive' : 'text-warning'}`}>
                    {warningText}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-muted/50 p-3 text-xs text-muted-foreground flex items-center justify-between">
          <span>{SUBSCRIPTION_COPY.UPGRADE_PROMPT}</span>
        </div>
      </CardContent>
    </Card>
  );
}
