'use client';

import * as React from 'react';
import { StatusCategory, WorkflowStatsSummary } from '@trackit/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { GitBranchIcon } from 'lucide-react';
import { DASHBOARD_ANALYTICS_COPY, DASHBOARD_WORKFLOW_COPY } from '../dashboard.constants';
import { STATUS_CATEGORY_LABELS } from '@/features/workflows/workflows.constants';
import { StatusBadge } from '@/features/tickets/components/StatusBadge';

const STAGE_PROGRESS_COLORS: Record<StatusCategory, string> = {
  [StatusCategory.INITIAL]: 'bg-status-received-fg',
  [StatusCategory.IN_PROGRESS]: 'bg-status-progress-fg',
  [StatusCategory.READY]: 'bg-status-ready-fg',
  [StatusCategory.COMPLETED]: 'bg-status-done-fg',
  [StatusCategory.CANCELLED]: 'bg-status-cancelled-fg',
};

interface WorkflowStagesCardProps {
  workflows?: WorkflowStatsSummary[];
  isLoading?: boolean;
}

export function WorkflowStagesCard({
  workflows = [],
  isLoading,
}: WorkflowStagesCardProps) {
  const [selectedWorkflowId, setSelectedWorkflowId] = React.useState<
    string | null
  >(null);

  const activeWorkflowId = React.useMemo(() => {
    if (
      selectedWorkflowId &&
      workflows.some((w) => w.workflowId === selectedWorkflowId)
    ) {
      return selectedWorkflowId;
    }
    const defaultWf = workflows.find((w) => w.isDefault);
    return defaultWf ? defaultWf.workflowId : workflows[0]?.workflowId || '';
  }, [workflows, selectedWorkflowId]);

  if (isLoading) {
    return (
      <Card className="shadow-xs h-full flex flex-col">
        <CardHeader className="flex flex-col gap-4 border-b p-6 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Skeleton className="size-5 rounded-md" />
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-4 w-64" />
          </div>
          <Skeleton className="h-10 w-44 rounded-[10px]" />
        </CardHeader>
        <CardContent className="space-y-5 p-6 pt-5">
          <Skeleton className="h-3.5 w-full rounded-full" />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl border border-border p-3.5"
              >
                <div className="flex items-center gap-2.5">
                  <Skeleton className="h-6 w-24 rounded-full" />
                  <Skeleton className="h-3.5 w-16" />
                </div>
                <Skeleton className="h-6 w-10" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (workflows.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {DASHBOARD_WORKFLOW_COPY.TITLE}
          </CardTitle>
          <CardDescription>
            {DASHBOARD_WORKFLOW_COPY.DESCRIPTION}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground py-6 text-center">
            {DASHBOARD_WORKFLOW_COPY.NO_WORKFLOWS}
          </p>
        </CardContent>
      </Card>
    );
  }

  const currentWorkflow =
    workflows.find((w) => w.workflowId === activeWorkflowId) || workflows[0];
  const workflowTotal = currentWorkflow?.totalTickets || 0;

  return (
    <Card className="shadow-xs h-full flex flex-col">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 pb-5 border-b">
        <div>
          <div className="flex items-center gap-2">
            <GitBranchIcon className="size-5 text-primary-text" />
            <CardTitle className="text-xl">
              {DASHBOARD_WORKFLOW_COPY.TITLE}
            </CardTitle>
            <Badge variant="outline" className="text-xs">
              {DASHBOARD_ANALYTICS_COPY.SCOPE_BADGE_CURRENT}
            </Badge>
            {currentWorkflow.isDefault && (
              <Badge variant="outline" className="text-xs">
                {DASHBOARD_WORKFLOW_COPY.DEFAULT_BADGE}
              </Badge>
            )}
          </div>
          <CardDescription className="mt-1 text-sm">
            {DASHBOARD_WORKFLOW_COPY.DESCRIPTION}
          </CardDescription>
        </div>

        {workflows.length > 1 && (
          <div className="w-full min-w-0 sm:w-auto sm:min-w-[18rem] sm:max-w-full">
            <Select
              value={currentWorkflow.workflowId}
              onValueChange={(val) => val && setSelectedWorkflowId(val)}
            >
              <SelectTrigger className="h-10 min-h-10 w-full max-w-full whitespace-normal text-sm sm:w-auto sm:min-w-[18rem]">
                <SelectValue
                  placeholder={DASHBOARD_WORKFLOW_COPY.WORKFLOW_SELECT_LABEL}
                  className="min-w-0 !line-clamp-none whitespace-normal break-words"
                >
                  {(val: string | null) => {
                    const wf = workflows.find((w) => w.workflowId === val);
                    if (!wf) return null;
                    return `${wf.workflowName}${
                      wf.isDefault
                        ? ` (${DASHBOARD_WORKFLOW_COPY.DEFAULT_BADGE})`
                        : ''
                    }`;
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {workflows.map((wf) => (
                  <SelectItem key={wf.workflowId} value={wf.workflowId}>
                    {wf.workflowName}{' '}
                    {wf.isDefault
                      ? `(${DASHBOARD_WORKFLOW_COPY.DEFAULT_BADGE})`
                      : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </CardHeader>

      <CardContent className="space-y-4 p-6 pt-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground pb-3 border-b">
          <span className="font-semibold text-sm text-foreground">
            {currentWorkflow.workflowName}
          </span>
          <span className="text-xs">
            <strong className="text-foreground text-sm font-bold">{workflowTotal}</strong>{' '}
            {DASHBOARD_WORKFLOW_COPY.TOTAL_WORKFLOW_TICKETS}
          </span>
        </div>

        {workflowTotal === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-12">
            {DASHBOARD_WORKFLOW_COPY.NO_TICKETS}
          </p>
        ) : (
          <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {currentWorkflow.stages.map((stage) => {
              const percentage =
                workflowTotal > 0
                  ? Math.round((stage.count / workflowTotal) * 100)
                  : 0;
              const categoryLabel =
                STATUS_CATEGORY_LABELS[stage.category] || stage.category;

              return (
                <div
                  key={stage.key}
                  className="grid h-full grid-rows-[auto_auto_1fr] gap-3 rounded-2xl border bg-card p-4 shadow-none transition-colors hover:border-foreground/30"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="min-w-0 break-words font-semibold text-base leading-tight text-foreground">
                      {stage.name}
                    </h4>
                    <span className="text-2xl font-extrabold text-foreground">
                      {stage.count}
                    </span>
                  </div>

                  <StatusBadge
                    status={stage.key}
                    category={stage.category}
                    label={categoryLabel}
                    className="w-fit"
                  />

                  <div className="space-y-2 self-end">
                    <div className="text-xs text-muted-foreground">{percentage}%</div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className={`h-full w-full origin-left transition-transform duration-[var(--motion-base)] ease-[var(--motion-easing)] ${STAGE_PROGRESS_COLORS[stage.category]}`}
                        style={{ transform: `scaleX(${percentage / 100})` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
