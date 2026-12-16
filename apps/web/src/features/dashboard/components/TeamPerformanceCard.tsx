'use client';

import * as React from 'react';
import { StaffPerformanceStat } from '@trackit/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from  '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { UsersIcon } from 'lucide-react';
import { DASHBOARD_ANALYTICS_COPY, DASHBOARD_TEAM_COPY } from '../dashboard.constants';
import { formatCurrency, formatRoleName } from '@/lib/utils';

interface TeamPerformanceCardProps {
  staffPerformance?: StaffPerformanceStat[];
  showRevenue?: boolean;
  isLoading?: boolean;
}

export function TeamPerformanceCard({
  staffPerformance = [],
  showRevenue = false,
  isLoading,
}: TeamPerformanceCardProps) {
  if (isLoading) {
    return (
      <Card className="shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between border-b p-6 pb-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="size-5 rounded-md" />
              <Skeleton className="h-6 w-52" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-4 w-72" />
          </div>
          <Skeleton className="h-6 w-28 rounded-full" />
        </CardHeader>
        <CardContent className="space-y-3 p-6 pt-5">
          <div className="grid grid-cols-5 gap-4 border-b border-border pb-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-16" />
            <Skeleton className="ml-auto h-4 w-16" />
            <Skeleton className="ml-auto h-4 w-16" />
            <Skeleton className="ml-auto h-4 w-20" />
          </div>
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="grid grid-cols-5 items-center gap-4 border-b border-border/50 py-2.5 last:border-b-0"
            >
              <div className="space-y-1">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-36" />
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="ml-auto h-4 w-8" />
              <Skeleton className="ml-auto h-4 w-8" />
              <Skeleton className="ml-auto h-4 w-12" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between p-6 pb-5 border-b">
        <div>
          <div className="flex items-center gap-2">
            <UsersIcon className="size-5 text-primary-text" />
            <CardTitle className="text-xl">
              {DASHBOARD_TEAM_COPY.TITLE}
            </CardTitle>
            <Badge variant="outline" className="text-xs">
              {DASHBOARD_ANALYTICS_COPY.SCOPE_BADGE_ALL_TIME}
            </Badge>
          </div>
          <CardDescription className="mt-1 text-sm">
            {DASHBOARD_TEAM_COPY.DESCRIPTION}
          </CardDescription>
        </div>
        <Badge variant="secondary" className="text-xs px-2.5 py-1">
          {staffPerformance.length} {DASHBOARD_TEAM_COPY.SUMMARY_LABEL}
        </Badge>
      </CardHeader>

      <CardContent className="p-6 pt-5">
        {staffPerformance.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            {DASHBOARD_TEAM_COPY.EMPTY}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="h-12 border-b">
                  <TableHead className="font-semibold text-sm">{DASHBOARD_TEAM_COPY.MEMBER_HEADER}</TableHead>
                  <TableHead className="font-semibold text-sm">{DASHBOARD_TEAM_COPY.ROLE_HEADER}</TableHead>
                  <TableHead className="text-center font-semibold text-sm">
                    {DASHBOARD_TEAM_COPY.CREATED_HEADER}
                  </TableHead>
                  <TableHead className="text-center font-semibold text-sm">
                    {DASHBOARD_TEAM_COPY.COMPLETED_HEADER}
                  </TableHead>
                  <TableHead className="text-right font-semibold text-sm">
                    {DASHBOARD_TEAM_COPY.UPDATES_HEADER}
                  </TableHead>
                  {showRevenue && (
                    <TableHead className="text-right font-semibold text-sm">
                      {DASHBOARD_TEAM_COPY.COLLECTED_HEADER}
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {staffPerformance.map((member) => (
                  <TableRow key={member.userId} className="h-16">
                    <TableCell className="py-4">
                      <div>
                        <p className="font-semibold text-sm text-foreground">
                          {member.name}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {member.email}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <Badge variant="outline" className="text-xs font-normal">
                        {formatRoleName(member.role)}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center font-bold text-sm py-4">
                      {member.ticketsCreated}
                    </TableCell>
                    <TableCell className="text-center py-4">
                      <Badge variant="success" className="text-xs font-semibold px-2 py-0.5">
                        {member.ticketsCompleted}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground text-sm font-semibold tabular-nums py-4">
                      {member.totalStatusUpdates}
                    </TableCell>
                    {showRevenue && (
                      <TableCell className="text-right text-sm font-bold tabular-nums text-foreground py-4">
                        {formatCurrency(member.amountCollected ?? 0)}
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

