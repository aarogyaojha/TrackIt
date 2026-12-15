'use client';

import * as React from 'react';
import Link from 'next/link';
import { RecentTicketActivity } from '@trackit/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ActivityIcon, ArrowRightIcon } from 'lucide-react';
import { DASHBOARD_ACTIVITY_COPY, DASHBOARD_ANALYTICS_COPY } from '../dashboard.constants';
import { STATUS_CATEGORY_LABELS } from '@/features/workflows/workflows.constants';
import { ROUTES } from '@/constants/app.constants';
import { StatusBadge } from '@/features/tickets/components/StatusBadge';

interface RecentActivityCardProps {
  recentActivity?: RecentTicketActivity[];
  isLoading?: boolean;
}

export function RecentActivityCard({
  recentActivity = [],
  isLoading,
}: RecentActivityCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {DASHBOARD_ACTIVITY_COPY.TITLE}
          </CardTitle>
          <CardDescription>
            {DASHBOARD_ACTIVITY_COPY.DESCRIPTION}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-12 bg-muted rounded-2xl animate-pulse" />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-xs flex flex-col h-full">
      <CardHeader className="flex flex-row items-center justify-between p-6 pb-5 border-b">
        <div>
          <div className="flex items-center gap-2">
            <ActivityIcon className="size-5 text-primary-text" />
            <CardTitle className="text-xl">
              {DASHBOARD_ACTIVITY_COPY.TITLE}
            </CardTitle>
            <Badge variant="outline" className="text-xs">
              {DASHBOARD_ANALYTICS_COPY.SCOPE_BADGE_CURRENT}
            </Badge>
          </div>
          <CardDescription className="mt-1 text-sm">
            {DASHBOARD_ACTIVITY_COPY.DESCRIPTION}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-4 p-6 pt-5">
        {recentActivity.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {DASHBOARD_ACTIVITY_COPY.EMPTY}
          </p>
        ) : (
          <div className="space-y-3.5">
            {recentActivity.map((ticket) => {
              const categoryLabel =
                STATUS_CATEGORY_LABELS[ticket.statusCategory] ||
                ticket.statusCategory;

              return (
                <Link
                  key={ticket.id}
                  href={`${ROUTES.TICKETS}/${ticket.id}`}
                  className="flex items-center justify-between p-3.5 rounded-2xl border bg-muted/20 hover:bg-muted/40 transition-colors group"
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-primary-text">
                        {ticket.code}
                      </span>
                      <span className="text-xs font-medium text-foreground truncate">
                        {ticket.customerName}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-1">
                      {ticket.itemDescription}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge
                      status={ticket.status}
                      category={ticket.statusCategory}
                      label={categoryLabel}
                    />
                    <ArrowRightIcon className="size-3.5 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <div className="border-t pt-4">
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="w-full justify-center h-10 font-medium"
          >
            <Link href={ROUTES.TICKETS}>
              {DASHBOARD_ACTIVITY_COPY.VIEW_ALL_BUTTON}
              <ArrowRightIcon className="ml-1.5 size-3.5" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
