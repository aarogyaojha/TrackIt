import * as React from 'react';
import { OrgStatus } from '@trackit/types';
import { StatusBadge as StatusChip } from '@/features/tickets/components/StatusBadge';
import {
  ORG_STATUS_CATEGORY,
  ORG_STATUS_LABELS,
} from '../superadmin.constants';

export interface OrgStatusBadgeProps {
  status: OrgStatus;
  className?: string;
}

export function OrgStatusBadge({ status, className }: OrgStatusBadgeProps) {
  const label = ORG_STATUS_LABELS[status] || status;
  const category = ORG_STATUS_CATEGORY[status];

  return (
    <StatusChip
      status={category ? status : 'UNKNOWN_ORGANIZATION_STATUS'}
      label={label}
      category={category}
      neutral={!category}
      className={category ? className : `bg-muted text-muted-foreground ${className || ''}`}
    />
  );
}
