import * as React from 'react';
import { PaymentStatus } from '@trackit/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { PAYMENT_STATUS_LABELS } from '../tickets.constants';

export interface PaymentStatusBadgeProps {
  status?: PaymentStatus | null;
  className?: string;
}

export function PaymentStatusBadge({
  status = PaymentStatus.UNPAID,
  className,
}: PaymentStatusBadgeProps) {
  const resolvedStatus = status || PaymentStatus.UNPAID;
  const label = PAYMENT_STATUS_LABELS[resolvedStatus] || resolvedStatus;
  const classes =
    resolvedStatus === PaymentStatus.UNPAID
      ? 'bg-status-cancelled-bg text-status-cancelled-fg'
      : resolvedStatus === PaymentStatus.PARTIAL
        ? 'bg-status-progress-bg text-status-progress-fg'
        : 'bg-status-ready-bg text-status-ready-fg';

  return (
    <Badge variant="secondary" className={cn('rounded-full gap-1.5', classes, className)}>
      <span
        aria-hidden="true"
        className={cn(
          'size-1.5 shrink-0 rounded-full',
          resolvedStatus === PaymentStatus.UNPAID
            ? 'bg-status-cancelled-fg'
            : resolvedStatus === PaymentStatus.PARTIAL
              ? 'bg-status-progress-fg'
              : 'bg-status-ready-fg',
        )}
      />
      {label}
    </Badge>
  );
}
