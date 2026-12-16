'use client';

import * as React from 'react';
import { RevenueDashboardSummary } from '@trackit/types';
import {
  BanknoteIcon,
  CheckCircle2Icon,
  ClockIcon,
  WalletIcon,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/utils';
import { DASHBOARD_REVENUE_COPY } from '../dashboard.constants';

interface RevenueSummaryCardProps {
  revenue?: RevenueDashboardSummary | null;
  isLoading?: boolean;
}

export function RevenueSummaryCard({
  revenue,
  isLoading,
}: RevenueSummaryCardProps) {
  if (isLoading) {
    return (
      <Card className="shadow-xs">
        <CardHeader className="flex flex-col gap-3 border-b border-border/40 p-6 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="size-5 rounded-md" />
              <Skeleton className="h-6 w-52" />
            </div>
            <Skeleton className="h-4 w-72" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 p-6 pt-5 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-2xl border border-border bg-muted/20 p-5"
            >
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-8 w-28" />
                <Skeleton className="h-3 w-32" />
              </div>
              <Skeleton className="size-10 rounded-xl" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  if (!revenue) {
    return null;
  }

  if (revenue.scope === 'own') {
    return (
      <Card className="shadow-xs">
        <CardHeader className="p-6 pb-5 border-b border-border/40">
          <div className="flex items-center gap-2">
            <WalletIcon className="size-5 text-primary-text" />
            <CardTitle className="text-xl">
              {DASHBOARD_REVENUE_COPY.OWN_TITLE}
            </CardTitle>
          </div>
          <CardDescription className="mt-1 text-sm">
            {DASHBOARD_REVENUE_COPY.OWN_DESCRIPTION}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 pt-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-border bg-muted/20 p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {DASHBOARD_REVENUE_COPY.OWN_COLLECTED_LABEL}
                </p>
                <p className="text-3xl font-extrabold tracking-tight tabular-nums text-foreground mt-1">
                  {formatCurrency(revenue.myCollectedAmount)}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-primary/10 text-primary-text">
                <BanknoteIcon className="size-5" />
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-muted/20 p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {DASHBOARD_REVENUE_COPY.OWN_PAYMENTS_COUNT_LABEL}
                </p>
                <p className="text-3xl font-extrabold tracking-tight tabular-nums text-foreground mt-1">
                  {revenue.myPaymentsCount}
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-secondary text-secondary-foreground">
                <CheckCircle2Icon className="size-5" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-xs">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-6 pb-5 border-b border-border/40">
        <div>
          <div className="flex items-center gap-2">
            <WalletIcon className="size-5 text-primary-text" />
            <CardTitle className="text-xl">
              {DASHBOARD_REVENUE_COPY.ALL_TITLE}
            </CardTitle>
          </div>
          <CardDescription className="mt-1 text-sm">
            {DASHBOARD_REVENUE_COPY.ALL_DESCRIPTION}
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success" className="text-xs">
            {revenue.paidTicketsCount} {DASHBOARD_REVENUE_COPY.PAID_TICKETS_LABEL}
          </Badge>
          <Badge variant="warning" className="text-xs">
            {revenue.partialTicketsCount}{' '}
            {DASHBOARD_REVENUE_COPY.PARTIAL_TICKETS_LABEL}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {revenue.unpaidTicketsCount}{' '}
            {DASHBOARD_REVENUE_COPY.UNPAID_TICKETS_LABEL}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-6 pt-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 lg:gap-6">
          <div className="rounded-2xl border border-primary bg-muted/20 p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {DASHBOARD_REVENUE_COPY.TOTAL_BILLED_TITLE}
              </span>
              <div className="p-2 rounded-lg bg-primary/10 text-primary-text">
                <BanknoteIcon className="size-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-2xl lg:text-3xl font-extrabold tracking-tight tabular-nums text-foreground">
                {formatCurrency(revenue.totalBilled)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {DASHBOARD_REVENUE_COPY.TOTAL_BILLED_DESC}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-success bg-muted/20 p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {DASHBOARD_REVENUE_COPY.TOTAL_COLLECTED_TITLE}
              </span>
              <div className="p-2 rounded-lg bg-success/10 text-success">
                <CheckCircle2Icon className="size-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-2xl lg:text-3xl font-extrabold tracking-tight tabular-nums text-foreground">
                {formatCurrency(revenue.totalCollected)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {DASHBOARD_REVENUE_COPY.TOTAL_COLLECTED_DESC}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-warning bg-muted/20 p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                {DASHBOARD_REVENUE_COPY.TOTAL_PENDING_TITLE}
              </span>
              <div className="p-2 rounded-lg bg-warning/10 text-warning">
                <ClockIcon className="size-4" />
              </div>
            </div>
            <div className="mt-3">
              <p className="text-2xl lg:text-3xl font-extrabold tracking-tight tabular-nums text-foreground">
                {formatCurrency(revenue.totalPending)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {DASHBOARD_REVENUE_COPY.TOTAL_PENDING_DESC}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
