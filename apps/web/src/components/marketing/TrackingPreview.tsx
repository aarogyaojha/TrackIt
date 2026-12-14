import { ArrowUpRight, Bike } from 'lucide-react';
import { StatusCategory } from '@trackit/types';
import { StatusBadge } from '@/features/tickets/components/StatusBadge';
import { TicketStatusStepper } from '@/features/public-tracking/components/TicketStatusStepper';
import { LANDING_COPY } from '@/constants/marketing.constants';

export function TrackingPreview() {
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
          <StatusBadge
            status="bike_ready"
            category={StatusCategory.READY}
            label={LANDING_COPY.SAMPLE_CURRENT_STATUS}
          />
        </div>

        <div className="min-w-0 overflow-hidden rounded-2xl border border-border bg-card px-3 py-2 sm:px-4">
          <TicketStatusStepper
            status="bike_ready"
            category={StatusCategory.READY}
            customerLabel={LANDING_COPY.SAMPLE_CURRENT_STATUS}
            stages={[...LANDING_COPY.SAMPLE_STAGES]}
          />
        </div>
      </div>
    </div>
  );
}
