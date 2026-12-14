 'use client';

import * as React from 'react';
import { ArrowUpRight, Bike } from 'lucide-react';
import { StatusCategory } from '@trackit/types';
import { StatusBadge } from '@/features/tickets/components/StatusBadge';
import { TicketStatusStepper } from '@/features/public-tracking/components/TicketStatusStepper';
import { LANDING_COPY } from '@/constants/marketing.constants';

export function TrackingPreview() {
  const [ready, setReady] = React.useState(true);

  React.useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (preference.matches) return;
    const interval = window.setInterval(() => setReady((value) => !value), 4500);
    const stopForReducedMotion = (event: MediaQueryListEvent) => {
      if (event.matches) window.clearInterval(interval);
    };
    preference.addEventListener('change', stopForReducedMotion);
    return () => {
      window.clearInterval(interval);
      preference.removeEventListener('change', stopForReducedMotion);
    };
  }, []);

  const status = ready ? 'bike_ready' : 'bike_in_progress';
  const label = ready ? LANDING_COPY.SAMPLE_CURRENT_STATUS : LANDING_COPY.SAMPLE_PROGRESS_STATUS;
  const category = ready ? StatusCategory.READY : StatusCategory.IN_PROGRESS;
  const stages: Array<{ customerLabel: string; customerDescription?: string; category: StatusCategory }> = LANDING_COPY.SAMPLE_STAGES.map((stage) => ({ ...stage }));
  if (!ready) stages[1] = { ...stages[1], customerLabel: LANDING_COPY.SAMPLE_PROGRESS_STATUS };
  return (
    <div className="mx-auto w-full max-w-[28rem] rounded-[2rem] border border-border bg-card p-3">
      <div className="rounded-[1.5rem] border border-border bg-background p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary-text">
              <Bike className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                {LANDING_COPY.SAMPLE_UPDATED_LABEL}
              </p>
              <p className="truncate text-sm font-semibold text-foreground">
                {LANDING_COPY.SAMPLE_ITEM}
              </p>
            </div>
          </div>
          <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-muted-foreground">
              {LANDING_COPY.SAMPLE_TRACKING_LABEL}
            </p>
            <p className="font-mono text-sm font-semibold text-primary-text">
              {LANDING_COPY.SAMPLE_TICKET_CODE}
            </p>
          </div>
          <div key={status} className="status-crossfade"><StatusBadge status={status} category={category} label={label} /></div>
        </div>

        <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card px-3 py-2 sm:px-4">
          <TicketStatusStepper
            status={status}
            category={category}
            customerLabel={label}
            stages={stages}
            autoScrollCurrentStage={false}
          />
        </div>
      </div>
    </div>
  );
}
