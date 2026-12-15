'use client';

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { TicketAnalyticsResponse } from '@trackit/types';
import {
  AlertCircleIcon,
  BarChart3Icon,
  RefreshCwIcon,
  TableIcon,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { cn, formatCurrency } from '@/lib/utils';
import { useDashboardAnalytics } from '../api/useDashboardAnalytics';
import { DASHBOARD_ANALYTICS_COPY } from '../dashboard.constants';
import {
  ANALYTICS_DEFAULT_TIMEZONE,
  AnalyticsRangePreset,
  formatAnalyticsBucketLabel,
  formatAnalyticsDelta,
  ResolvedDateRange,
  resolveDateRangeFromUrl,
} from '../utils/analytics.utils';
import { DateRangeFilter } from './DateRangeFilter';

const VOLUME_CHART_CONFIG: ChartConfig = {
  created: {
    label: DASHBOARD_ANALYTICS_COPY.SERIES_CREATED_LABEL,
    color: 'var(--chart-1)',
  },
  completed: {
    label: DASHBOARD_ANALYTICS_COPY.SERIES_COMPLETED_LABEL,
    color: 'var(--chart-2)',
  },
};

const COLLECTIONS_CHART_CONFIG: ChartConfig = {
  collected: {
    label: DASHBOARD_ANALYTICS_COPY.SERIES_COLLECTED_LABEL,
    color: 'var(--status-ready-fg)',
  },
};

interface DashboardAnalyticsViewProps {
  resolvedRange: ResolvedDateRange;
  onSelectPreset: (preset: Exclude<AnalyticsRangePreset, 'custom'>) => void;
  onApplyCustomRange: (from: string, to: string) => void;
  data?: TicketAnalyticsResponse;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  canViewRevenue: boolean;
}

export function DashboardAnalyticsView({
  resolvedRange,
  onSelectPreset,
  onApplyCustomRange,
  data,
  isLoading,
  isError,
  onRetry,
  canViewRevenue,
}: DashboardAnalyticsViewProps) {
  const [showCreated, setShowCreated] = React.useState(true);
  const [showCompleted, setShowCompleted] = React.useState(true);
  const [volumeTableMode, setVolumeTableMode] = React.useState(false);
  const [collectionsTableMode, setCollectionsTableMode] = React.useState(false);

  const bucket = data?.range.bucket ?? resolvedRange.bucket;
  const series = React.useMemo(
    () =>
      (data?.series ?? []).map((point) => ({
        ...point,
        label: formatAnalyticsBucketLabel(point.bucketStart, bucket),
      })),
    [data?.series, bucket],
  );

  const collections = React.useMemo(
    () =>
      (data?.collections ?? []).map((point) => ({
        ...point,
        label: formatAnalyticsBucketLabel(point.bucketStart, bucket),
      })),
    [data?.collections, bucket],
  );

  const hasCollectionsSection =
    data !== undefined
      ? data.collections !== undefined
      : isLoading && canViewRevenue;

  const isVolumeEmpty =
    !isLoading &&
    !isError &&
    series.every((p) => p.created === 0 && p.completed === 0);

  const isCollectionsEmpty =
    !isLoading &&
    !isError &&
    collections.every((p) => p.collected === 0);

  const kpiCards = [
    {
      key: 'created',
      title: DASHBOARD_ANALYTICS_COPY.KPI_CREATED_TITLE,
      value: data ? data.kpis.created.current.toLocaleString() : '—',
      delta: formatAnalyticsDelta(data?.kpis.created.delta, '%'),
    },
    {
      key: 'completed',
      title: DASHBOARD_ANALYTICS_COPY.KPI_COMPLETED_TITLE,
      value: data ? data.kpis.completed.current.toLocaleString() : '—',
      delta: formatAnalyticsDelta(data?.kpis.completed.delta, '%'),
    },
    {
      key: 'cancelled',
      title: DASHBOARD_ANALYTICS_COPY.KPI_CANCELLED_TITLE,
      value: data ? data.kpis.cancelled.current.toLocaleString() : '—',
      delta: formatAnalyticsDelta(data?.kpis.cancelled.delta, '%'),
    },
    {
      key: 'completionRate',
      title: DASHBOARD_ANALYTICS_COPY.KPI_COMPLETION_RATE_TITLE,
      value: data ? `${data.kpis.completionRate.current}%` : '—',
      delta: formatAnalyticsDelta(data?.kpis.completionRate.deltaPoints, 'pp'),
      subtitle: DASHBOARD_ANALYTICS_COPY.KPI_COMPLETION_RATE_DESC,
    },
  ];

  const handleToggleCreated = () => {
    if (showCreated && !showCompleted) return;
    setShowCreated((prev) => !prev);
  };

  const handleToggleCompleted = () => {
    if (showCompleted && !showCreated) return;
    setShowCompleted((prev) => !prev);
  };

  return (
    <section aria-label={DASHBOARD_ANALYTICS_COPY.SECTION_TITLE} className="space-y-4">
      {/* Header + URL-synced range preset control */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-foreground">
            {DASHBOARD_ANALYTICS_COPY.SECTION_TITLE}
          </h2>
          <p className="text-sm text-muted-foreground">
            {DASHBOARD_ANALYTICS_COPY.SECTION_DESCRIPTION}
          </p>
        </div>

        <DateRangeFilter
          resolvedRange={resolvedRange}
          onSelectPreset={onSelectPreset}
          onApplyCustomRange={onApplyCustomRange}
        />
      </div>

      {/* Period-over-period KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((kpi) => (
          <Card key={kpi.key} className="min-w-0">
            <CardHeader className="pb-2">
              <CardDescription className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {kpi.title}
              </CardDescription>
              {isLoading ? (
                <Skeleton className="mt-1 h-8 w-20" />
              ) : (
                <CardTitle className="text-2xl font-bold tabular-nums">
                  {kpi.value}
                </CardTitle>
              )}
            </CardHeader>
            <CardContent className="pt-0">
              {isLoading ? (
                <Skeleton className="h-4 w-32" />
              ) : (
                <div className="space-y-0.5">
                  <p
                    className={cn(
                      'text-xs font-medium',
                      kpi.delta.tone === 'positive' && 'text-success',
                      kpi.delta.tone === 'negative' && 'text-destructive',
                      kpi.delta.tone === 'neutral' && 'text-muted-foreground',
                    )}
                  >
                    {kpi.delta.text}
                  </p>
                  {kpi.subtitle ? (
                    <p className="text-xs text-muted-foreground">{kpi.subtitle}</p>
                  ) : null}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts grid: 2 columns when collections is present, 1 column otherwise */}
      <div
        className={cn(
          'grid grid-cols-1 gap-6',
          hasCollectionsSection ? 'lg:grid-cols-2' : 'lg:grid-cols-1',
        )}
      >
        {/* Chart 1: Created vs Completed */}
        <Card className="min-w-0">
          <CardHeader className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <CardTitle className="text-base font-semibold">
                {DASHBOARD_ANALYTICS_COPY.CHART_VOLUME_TITLE}
              </CardTitle>
              <CardDescription className="mt-1 text-xs">
                {DASHBOARD_ANALYTICS_COPY.CHART_VOLUME_DESC}
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setVolumeTableMode((prev) => !prev)}
              className="min-h-11 shrink-0 gap-1.5"
            >
              {volumeTableMode ? (
                <>
                  <BarChart3Icon className="size-4" />
                  {DASHBOARD_ANALYTICS_COPY.VIEW_AS_CHART}
                </>
              ) : (
                <>
                  <TableIcon className="size-4" />
                  {DASHBOARD_ANALYTICS_COPY.VIEW_AS_TABLE}
                </>
              )}
            </Button>
          </CardHeader>

          <CardContent className="pt-4">
            {isLoading ? (
              <Skeleton className="h-[240px] w-full rounded-xl" />
            ) : isError ? (
              <AnalyticsErrorState onRetry={onRetry} />
            ) : isVolumeEmpty ? (
              <AnalyticsEmptyState
                title={DASHBOARD_ANALYTICS_COPY.EMPTY_VOLUME_TITLE}
                description={DASHBOARD_ANALYTICS_COPY.EMPTY_VOLUME_DESC}
              />
            ) : volumeTableMode ? (
              <div className="max-h-[280px] overflow-x-auto overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{DASHBOARD_ANALYTICS_COPY.TABLE_DATE_HEADER}</TableHead>
                      <TableHead className="text-right">
                        {DASHBOARD_ANALYTICS_COPY.SERIES_CREATED_LABEL}
                      </TableHead>
                      <TableHead className="text-right">
                        {DASHBOARD_ANALYTICS_COPY.SERIES_COMPLETED_LABEL}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {series.map((row) => (
                      <TableRow key={row.bucketStart}>
                        <TableCell className="font-medium">{row.label}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          {row.created}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {row.completed}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Legend toggles */}
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant={showCreated ? 'tonal' : 'outline'}
                    size="sm"
                    aria-pressed={showCreated}
                    onClick={handleToggleCreated}
                    className="min-h-11 gap-2 px-3 text-xs"
                  >
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: 'var(--chart-1)' }}
                    />
                    {DASHBOARD_ANALYTICS_COPY.SERIES_CREATED_LABEL}
                  </Button>
                  <Button
                    type="button"
                    variant={showCompleted ? 'tonal' : 'outline'}
                    size="sm"
                    aria-pressed={showCompleted}
                    onClick={handleToggleCompleted}
                    className="min-h-11 gap-2 px-3 text-xs"
                  >
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: 'var(--chart-2)' }}
                    />
                    {DASHBOARD_ANALYTICS_COPY.SERIES_COMPLETED_LABEL}
                  </Button>
                </div>

                <ChartContainer
                  config={VOLUME_CHART_CONFIG}
                  className="h-[220px] w-full aspect-auto"
                >
                  <LineChart
                    data={series}
                    margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      minTickGap={24}
                    />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      width={36}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    {showCreated ? (
                      <Line
                        type="monotone"
                        dataKey="created"
                        stroke="var(--chart-1)"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                    ) : null}
                    {showCompleted ? (
                      <Line
                        type="monotone"
                        dataKey="completed"
                        stroke="var(--chart-2)"
                        strokeWidth={2}
                        dot={false}
                        activeDot={{ r: 4 }}
                      />
                    ) : null}
                  </LineChart>
                </ChartContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Chart 2: Collected (payments received) — only when API returned collections */}
        {hasCollectionsSection ? (
          <Card className="min-w-0">
            <CardHeader className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <CardTitle className="text-base font-semibold">
                  {DASHBOARD_ANALYTICS_COPY.CHART_COLLECTIONS_TITLE}
                </CardTitle>
                <CardDescription className="mt-1 text-xs">
                  {DASHBOARD_ANALYTICS_COPY.CHART_COLLECTIONS_DESC}
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCollectionsTableMode((prev) => !prev)}
                className="min-h-11 shrink-0 gap-1.5"
              >
                {collectionsTableMode ? (
                  <>
                    <BarChart3Icon className="size-4" />
                    {DASHBOARD_ANALYTICS_COPY.VIEW_AS_CHART}
                  </>
                ) : (
                  <>
                    <TableIcon className="size-4" />
                    {DASHBOARD_ANALYTICS_COPY.VIEW_AS_TABLE}
                  </>
                )}
              </Button>
            </CardHeader>

            <CardContent className="pt-4">
              {isLoading ? (
                <Skeleton className="h-[240px] w-full rounded-xl" />
              ) : isError ? (
                <AnalyticsErrorState onRetry={onRetry} />
              ) : isCollectionsEmpty ? (
                <AnalyticsEmptyState
                  title={DASHBOARD_ANALYTICS_COPY.EMPTY_COLLECTIONS_TITLE}
                  description={DASHBOARD_ANALYTICS_COPY.EMPTY_COLLECTIONS_DESC}
                />
              ) : collectionsTableMode ? (
                <div className="max-h-[280px] overflow-x-auto overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>
                          {DASHBOARD_ANALYTICS_COPY.TABLE_DATE_HEADER}
                        </TableHead>
                        <TableHead className="text-right">
                          {DASHBOARD_ANALYTICS_COPY.SERIES_COLLECTED_LABEL}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {collections.map((row) => (
                        <TableRow key={row.bucketStart}>
                          <TableCell className="font-medium">
                            {row.label}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatCurrency(row.collected)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <ChartContainer
                  config={COLLECTIONS_CHART_CONFIG}
                  className="h-[264px] w-full aspect-auto"
                >
                  <BarChart
                    data={collections}
                    margin={{ top: 8, right: 8, left: 4, bottom: 0 }}
                  >
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      minTickGap={24}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      width={52}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value) => formatCurrency(Number(value))}
                        />
                      }
                    />
                    <Bar
                      dataKey="collected"
                      fill="var(--status-ready-fg)"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ChartContainer>
              )}
            </CardContent>
          </Card>
        ) : null}
      </div>
    </section>
  );
}

function AnalyticsEmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/40 px-4 text-center">
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="mt-1 max-w-xs text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

function AnalyticsErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-destructive/40 bg-muted/40 px-4 text-center">
      <AlertCircleIcon className="mb-2 size-5 text-destructive" />
      <p className="text-sm font-medium text-foreground">
        {DASHBOARD_ANALYTICS_COPY.ERROR_TITLE}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">
        {DASHBOARD_ANALYTICS_COPY.ERROR_DESC}
      </p>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onRetry}
        className="mt-3 min-h-11 gap-1.5"
      >
        <RefreshCwIcon className="size-3.5" />
        {DASHBOARD_ANALYTICS_COPY.RETRY_BUTTON}
      </Button>
    </div>
  );
}

export function DashboardAnalyticsSection() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const permissions = usePermissions();

  const rangeParam = searchParams.get('range');
  const fromParam = searchParams.get('from');
  const toParam = searchParams.get('to');

  const resolvedRange = React.useMemo(
    () =>
      resolveDateRangeFromUrl(
        { range: rangeParam, from: fromParam, to: toParam },
        ANALYTICS_DEFAULT_TIMEZONE,
      ),
    [rangeParam, fromParam, toParam],
  );

  const { data, isLoading, isError, refetch } = useDashboardAnalytics({
    from: resolvedRange.from,
    to: resolvedRange.to,
    bucket: resolvedRange.bucket,
    timezone: resolvedRange.timezone,
    enabled: permissions.canViewTickets,
  });

  const handleSelectPreset = React.useCallback(
    (nextPreset: Exclude<AnalyticsRangePreset, 'custom'>) => {
      const next = new URLSearchParams(searchParams.toString());
      next.set('range', nextPreset);
      next.delete('from');
      next.delete('to');
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const handleApplyCustomRange = React.useCallback(
    (from: string, to: string) => {
      const next = new URLSearchParams(searchParams.toString());
      next.set('range', 'custom');
      next.set('from', from);
      next.set('to', to);
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  if (!permissions.canViewTickets) {
    return null;
  }

  return (
    <DashboardAnalyticsView
      resolvedRange={resolvedRange}
      onSelectPreset={handleSelectPreset}
      onApplyCustomRange={handleApplyCustomRange}
      data={data}
      isLoading={isLoading}
      isError={isError}
      onRetry={() => void refetch()}
      canViewRevenue={
        permissions.canViewAllRevenue || permissions.canViewOwnRevenue
      }
    />
  );
}
