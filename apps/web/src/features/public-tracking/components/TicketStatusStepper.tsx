import * as React from 'react';
import { StatusCategory, TicketStatus } from '@trackit/types';
import {
  Check,
  Clock,
  PackageCheck,
  Sparkles,
  Wrench,
  XCircle,
} from 'lucide-react';
import { WorkflowDetail } from '@/features/workflows/api/types';
import { StatusBadge } from '@/features/tickets/components/StatusBadge';
import {
  PUBLIC_STEPPER_STATUSES,
  PUBLIC_TRACKING_COPY,
  TICKET_STATUS_LABELS,
} from '../public-tracking.constants';

interface TicketStatusStepperProps {
  status?: TicketStatus | string;
  category?: StatusCategory;
  customerLabel?: string;
  stages?: Array<{
    customerLabel: string;
    customerDescription?: string;
    category: StatusCategory;
  }>;
  workflow?: WorkflowDetail;
  animateCurrentStage?: boolean;
  autoScrollCurrentStage?: boolean;
}

const CATEGORY_ICONS: Record<
  StatusCategory,
  React.ComponentType<{ className?: string }>
> = {
  [StatusCategory.INITIAL]: Clock,
  [StatusCategory.IN_PROGRESS]: Wrench,
  [StatusCategory.READY]: Sparkles,
  [StatusCategory.COMPLETED]: PackageCheck,
  [StatusCategory.CANCELLED]: XCircle,
};

const LEGACY_STEP_ICONS: Record<
  (typeof PUBLIC_STEPPER_STATUSES)[number],
  React.ComponentType<{ className?: string }>
> = {
  [TicketStatus.RECEIVED]: Clock,
  [TicketStatus.IN_PROGRESS]: Wrench,
  [TicketStatus.READY]: Sparkles,
  [TicketStatus.DELIVERED]: PackageCheck,
};

const CATEGORY_STEP_TONES: Record<StatusCategory, string> = {
  [StatusCategory.INITIAL]: 'bg-status-received-bg text-status-received-fg',
  [StatusCategory.IN_PROGRESS]: 'bg-status-progress-bg text-status-progress-fg',
  [StatusCategory.READY]: 'bg-status-ready-bg text-status-ready-fg',
  [StatusCategory.COMPLETED]: 'bg-status-done-bg text-status-done-fg',
  [StatusCategory.CANCELLED]: 'bg-status-cancelled-bg text-status-cancelled-fg',
};

export function TicketStatusStepper({
  status,
  category,
  customerLabel,
  stages,
  workflow,
  animateCurrentStage = true,
  autoScrollCurrentStage = true,
}: TicketStatusStepperProps) {
  const [pulseCurrent, setPulseCurrent] = React.useState(true);
  React.useEffect(() => {
    const timeout = window.setTimeout(() => setPulseCurrent(false), 360);
    return () => window.clearTimeout(timeout);
  }, []);
  // Normalize stages from either ticket.stages or workflow.statuses
  const rawSteps =
    stages && stages.length > 0
      ? stages.map((s, idx) => ({
          key: `stage-${idx}`,
          name: s.customerLabel,
          customerLabel: s.customerLabel,
          customerDescription: s.customerDescription,
          category: s.category,
          order: idx,
        }))
      : workflow?.statuses && workflow.statuses.length > 0
        ? workflow.statuses
        : null;
  const linearSteps = [...(rawSteps || [])]
    .filter((s) => s.category !== StatusCategory.CANCELLED)
    .sort((a, b) => a.order - b.order);
  const resolvedStepIndex = linearSteps.findIndex((s) => {
    if (customerLabel) {
      return (
        (s.customerLabel || '').toLowerCase().trim() ===
        customerLabel.toLowerCase().trim()
      );
    }
    if (status) {
      return (
        s.key.toLowerCase().trim() === (status as string).toLowerCase().trim()
      );
    }
    return category ? s.category === category : false;
  });
  const currentStepIndex =
    resolvedStepIndex >= 0
      ? resolvedStepIndex
      : category
        ? linearSteps.findIndex((s) => s.category === category)
        : -1;
  const currentStepRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!autoScrollCurrentStage) return;
    currentStepRef.current?.scrollIntoView({
      behavior: 'auto',
      block: 'nearest',
      inline: 'center',
    });
  }, [autoScrollCurrentStage, currentStepIndex]);

  if (rawSteps && rawSteps.length > 0) {
    const isCancelled =
      category === StatusCategory.CANCELLED ||
      status === TicketStatus.CANCELLED ||
      rawSteps.find(
        (s) =>
          status && s.key.toLowerCase() === (status as string).toLowerCase(),
      )?.category === StatusCategory.CANCELLED;

    if (isCancelled) {
      return (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/20 text-destructive">
            <XCircle className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-semibold text-destructive">
            {PUBLIC_TRACKING_COPY.CANCELLED_TITLE}
          </h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            {PUBLIC_TRACKING_COPY.CANCELLED_DESCRIPTION}
          </p>
        </div>
      );
    }

    return (
      <div className="w-full py-4 overflow-x-auto pb-6">
        <div
          className="flex md:grid items-start gap-3 relative min-w-max md:min-w-0"
          style={{
            gridTemplateColumns: `repeat(${linearSteps.length}, minmax(110px, 1fr))`,
            minWidth:
              linearSteps.length > 5
                ? `${linearSteps.length * 125}px`
                : undefined,
          }}
        >
          {linearSteps.map((step, index) => {
            const isCompleted = currentStepIndex > index;
            const isCurrent = currentStepIndex === index;
            const StepIcon = CATEGORY_ICONS[step.category] || Clock;

            return (
              <div
                key={step.key}
                ref={isCurrent ? currentStepRef : undefined}
                className="flex-1 flex flex-col items-center relative group min-w-[100px] scroll-mx-3"
              >
                {/* Connector line behind icon */}
                {index < linearSteps.length - 1 && (
                  <div
                    className="absolute top-5 left-1/2 z-0 h-1 w-full bg-muted"
                  ><span className={`absolute inset-y-0 left-0 w-full origin-left bg-primary transition-transform duration-[var(--motion-base)] ease-[var(--motion-easing)] ${currentStepIndex > index ? 'scale-x-100' : 'scale-x-0'}`} /></div>
                )}

                {/* Step indicator circle */}
                <div
                  className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-[var(--motion-base)] ${!animateCurrentStage ? '!duration-0' : ''} ${isCurrent && pulseCurrent && animateCurrentStage ? 'stepper-current-pulse' : ''} ${
                    isCompleted
                      ? 'bg-accent text-primary-text'
                      : isCurrent
                        ? `${CATEGORY_STEP_TONES[step.category]} ring-2 ring-ring ring-offset-2 ring-offset-background`
                        : 'bg-muted text-muted-foreground border border-border'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <StepIcon className="h-5 w-5" />
                  )}
                </div>

                {/* Step label */}
                <div className="mt-3 text-center px-1">
                  {isCurrent ? (
                    <StatusBadge
                      status={step.key}
                      category={step.category}
                      label={step.customerLabel || step.name}
                      className={!animateCurrentStage ? '!duration-0' : undefined}
                    />
                  ) : (
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                      {step.customerLabel || step.name}
                    </p>
                  )}
                  {step.customerDescription && isCurrent && (
                    <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2 max-w-[130px]">
                      {step.customerDescription}
                    </p>
                  )}
                  {isCurrent && (
                      <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-accent text-primary-text">
                      Current
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Legacy fallback without custom workflow
  if (status === TicketStatus.CANCELLED) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-6 text-center space-y-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/20 text-destructive">
          <XCircle className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-semibold text-destructive">
          {PUBLIC_TRACKING_COPY.CANCELLED_TITLE}
        </h3>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          {PUBLIC_TRACKING_COPY.CANCELLED_DESCRIPTION}
        </p>
      </div>
    );
  }

  const legacyStepIndex = PUBLIC_STEPPER_STATUSES.indexOf(
    status as (typeof PUBLIC_STEPPER_STATUSES)[number],
  );

  return (
    <div className="w-full py-4">
      <div className="grid grid-cols-4 gap-2 relative">
        {PUBLIC_STEPPER_STATUSES.map((stepStatus, index) => {
          const isCompleted = legacyStepIndex > index;
          const isCurrent = legacyStepIndex === index;
          const StepIcon = LEGACY_STEP_ICONS[stepStatus] || Clock;

          return (
            <div
              key={stepStatus}
              className="flex flex-col items-center relative group"
            >
              {/* Connector line behind icon */}
              {index < PUBLIC_STEPPER_STATUSES.length - 1 && (
                <div
                  className="absolute top-5 left-1/2 z-0 h-1 w-full bg-muted"
                ><span className={`absolute inset-y-0 left-0 w-full origin-left bg-primary transition-transform duration-[var(--motion-base)] ease-[var(--motion-easing)] ${legacyStepIndex > index ? 'scale-x-100' : 'scale-x-0'}`} /></div>
              )}

              {/* Step indicator circle */}
              <div
                className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full transition-colors duration-[var(--motion-base)] ${!animateCurrentStage ? '!duration-0' : ''} ${isCurrent && pulseCurrent && animateCurrentStage ? 'stepper-current-pulse' : ''} ${
                  isCompleted
                    ? 'bg-primary text-primary-foreground'
                    : isCurrent
                      ? 'bg-primary text-primary-foreground ring-2 ring-ring ring-offset-2 ring-offset-background'
                      : 'bg-muted text-muted-foreground border border-border'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-5 w-5" />
                ) : (
                  <StepIcon className="h-5 w-5" />
                )}
              </div>

              {/* Step label */}
              <div className="mt-3 text-center">
                {isCurrent ? (
                  <StatusBadge status={stepStatus} className={!animateCurrentStage ? '!duration-0' : undefined} />
                ) : (
                  <p className="text-xs sm:text-sm font-medium text-muted-foreground">
                    {TICKET_STATUS_LABELS[stepStatus]}
                  </p>
                )}
                {isCurrent && (
                  <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-primary/10 text-primary-text">
                    Current
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

