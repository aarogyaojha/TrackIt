import * as React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardSkeleton() {
  return (
    <div className="space-y-8">
      {/* Welcome Banner Skeleton */}
      <Card className="shadow-xs">
        <CardHeader className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div className="space-y-2">
            <Skeleton className="h-7 w-52" />
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-36 rounded-full" />
        </CardHeader>
      </Card>

      {/* Shared Date Filter Bar Skeleton */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <Skeleton className="h-6 w-52" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <Skeleton className="h-11 w-40 rounded-full" />
          <Skeleton className="h-3.5 w-56" />
        </div>
      </div>

      {/* Top 4 KPI Cards Skeleton */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="flex min-h-[148px] flex-col justify-between p-6">
            <CardHeader className="flex flex-row items-center justify-between p-0 pb-3">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="size-9 rounded-xl" />
            </CardHeader>
            <CardContent className="space-y-2 p-0">
              <Skeleton className="h-9 w-20" />
              <Skeleton className="h-3.5 w-36" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue & Payment Overview Skeleton */}
      <Card className="shadow-xs">
        <CardHeader className="flex flex-col gap-3 border-b border-border/40 p-6 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <Skeleton className="h-6 w-52" />
            <Skeleton className="h-4 w-72" />
          </div>
          <div className="flex gap-2">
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

      {/* Charts Grid Skeleton */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {[1, 2].map((card) => (
          <Card key={card}>
            <CardHeader className="flex flex-row items-start justify-between border-b pb-4">
              <div className="space-y-1.5">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-3.5 w-64" />
              </div>
              <Skeleton className="h-11 w-28 rounded-full" />
            </CardHeader>
            <CardContent className="pt-4">
              <div className="flex h-[200px] items-end gap-3 rounded-xl border border-border/60 p-4 pt-6">
                {[1, 2, 3, 4, 5, 6, 7].map((bar) => (
                  <Skeleton key={bar} className="h-28 w-full rounded-t-md" />
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
