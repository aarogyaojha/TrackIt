import * as React from 'react';
import { StatusCategory, TicketStatus } from '@trackit/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  TICKET_STATUS_BADGE_VARIANT,
  TICKET_STATUS_LABELS,
} from '../tickets.constants';
import { getStatusTone } from './status-tone';

const STATUS_TONE_CLASSES = {
  received: {
    chip: 'bg-status-received-bg text-status-received-fg',
    dot: 'bg-status-received-fg',
  },
  progress: {
    chip: 'bg-status-progress-bg text-status-progress-fg',
    dot: 'bg-status-progress-fg',
  },
  ready: {
    chip: 'bg-status-ready-bg text-status-ready-fg',
    dot: 'bg-status-ready-fg',
  },
  done: {
    chip: 'bg-status-done-bg text-status-done-fg',
    dot: 'bg-status-done-fg',
  },
  cancelled: {
    chip: 'bg-status-cancelled-bg text-status-cancelled-fg',
    dot: 'bg-status-cancelled-fg',
  },
} as const;

export interface StatusBadgeProps {
  status: TicketStatus | string;
  label?: string;
  className?: string;
  neutral?: boolean;
  category?: StatusCategory;
}

export function StatusBadge({
  status,
  label,
  className,
  neutral = false,
  category,
}: StatusBadgeProps) {
  const displayLabel =
    label ||
    TICKET_STATUS_LABELS[status as TicketStatus] ||
    status
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  const tone = getStatusTone(status, category);
  const variant = tone
    ? 'secondary'
    : neutral
      ? 'secondary'
      : TICKET_STATUS_BADGE_VARIANT[status as TicketStatus] || 'secondary';
  const toneClasses = tone ? STATUS_TONE_CLASSES[tone].chip : undefined;

  return (
    <Badge
      variant={variant}
      className={cn('rounded-full gap-1.5 transition-colors duration-[var(--motion-base)] ease-[var(--motion-easing)]', toneClasses, className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          'size-1.5 shrink-0 rounded-full',
          tone ? STATUS_TONE_CLASSES[tone].dot : 'bg-current',
        )}
      />
      {displayLabel}
    </Badge>
  );
}
