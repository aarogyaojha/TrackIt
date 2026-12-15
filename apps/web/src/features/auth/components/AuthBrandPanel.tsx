import { StatusCategory } from '@trackit/types';
import { Logo } from '@/components/Logo';
import { StatusBadge } from '@/features/tickets/components/StatusBadge';
import { LANDING_COPY } from '@/constants/marketing.constants';
import { APP_NAME } from '@/constants/app.constants';
import { cn } from '@/lib/utils';

export function AuthBrandPanel() {
  return (
    <aside className="relative hidden min-w-0 items-center justify-center overflow-hidden bg-brand-gradient p-10 text-primary-foreground lg:flex xl:p-16">
      <div className="relative z-10 w-full max-w-lg space-y-10">
        <Logo
          name={APP_NAME}
          className={cn(
            'text-xl text-primary-foreground',
            '[&>span:first-child]:border-primary-foreground/30 [&>span:first-child]:bg-primary-foreground/15',
          )}
        />
        <div className="space-y-4">
          <p className="text-sm font-medium text-primary-foreground/80">
            {LANDING_COPY.AUTH_PANEL_ATTRIBUTION}
          </p>
          <h2 className="font-heading text-2xl font-semibold leading-tight xl:text-3xl">
            {LANDING_COPY.AUTH_PANEL_VALUE}
          </h2>
        </div>
        <div className="rounded-2xl border border-border bg-background p-6 text-foreground">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-muted-foreground">
                {LANDING_COPY.SAMPLE_TRACKING_LABEL}
              </p>
              <p className="mt-1 font-mono text-sm font-semibold text-primary-text">
                {LANDING_COPY.SAMPLE_TICKET_CODE}
              </p>
            </div>
            <StatusBadge
              status="sample_ready"
              category={StatusCategory.READY}
              label={LANDING_COPY.SAMPLE_CURRENT_STATUS}
            />
          </div>
          <p className="mt-5 border-t border-border pt-4 text-sm font-medium text-foreground">
            {LANDING_COPY.SAMPLE_ITEM}
          </p>
        </div>
        <p className="-mt-6 text-sm text-primary-foreground/85">{LANDING_COPY.AUTH_PANEL_NOTE}</p>
      </div>
      <div aria-hidden="true" className="absolute -right-24 -top-24 size-80 rounded-full border border-primary-foreground/10" />
      <div aria-hidden="true" className="absolute -bottom-40 -left-24 size-[28rem] rounded-full border border-primary-foreground/10" />
    </aside>
  );
}
