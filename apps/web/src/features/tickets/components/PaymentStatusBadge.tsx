import * as React from 'react';
import { PaymentStatus } from '@trackit/types';
import { Badge } from '@/components/ui/badge';
import {
  PAYMENT_STATUS_BADGE_VARIANT,
  PAYMENT_STATUS_LABELS,
} from '../tickets.constants';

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
  const variant = PAYMENT_STATUS_BADGE_VARIANT[resolvedStatus] || 'outline';

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
}
