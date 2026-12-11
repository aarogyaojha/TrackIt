'use client';

import * as React from 'react';
import { StatusCategory, TicketStatus } from '@trackit/types';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ErrorCode } from '@/constants/error-codes';
import { ErrorMessages } from '@/constants/error-messages';
import { useWorkflow } from '@/features/workflows/api/useWorkflow';
import { useUpdateTicketStatus } from '../api/useUpdateTicketStatus';
import {
  TICKET_DETAIL_COPY,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_TRANSITIONS,
} from '../tickets.constants';

export interface StatusUpdateControlProps {
  ticketId: string;
  currentStatus: TicketStatus | string;
  workflowId?: string;
  price?: number | null;
  compact?: boolean;
}

export function StatusUpdateControl({
  ticketId,
  currentStatus,
  workflowId,
  price,
  compact = false,
}: StatusUpdateControlProps) {
  const [selectedStatus, setSelectedStatus] = React.useState<string | null>(
    null,
  );
  const { mutate: updateStatus, isPending } = useUpdateTicketStatus();
  const { data: workflow } = useWorkflow(workflowId);

  // Compute allowed transitions
  const allowedOptions: Array<{
    value: string;
    label: string;
    isCompleted?: boolean;
  }> = React.useMemo(() => {
    if (workflow?.statuses && workflow.statuses.length > 0) {
      const sorted = [...workflow.statuses].sort((a, b) => a.order - b.order);
      const currentItem = sorted.find(
        (s) => s.key.toLowerCase() === (currentStatus as string).toLowerCase(),
      );

      if (!currentItem) {
        // If current status not in workflow, allow moving to first step
        return sorted.slice(0, 1).map((s) => ({
          value: s.key,
          label: s.name,
          isCompleted: s.category === StatusCategory.COMPLETED,
        }));
      }

      // Terminal states cannot transition further
      if (
        currentItem.category === StatusCategory.COMPLETED ||
        currentItem.category === StatusCategory.CANCELLED
      ) {
        return [];
      }

      const currentIdx = sorted.findIndex(
        (s) => s.key.toLowerCase() === currentItem.key.toLowerCase(),
      );
      const nextStep =
        currentIdx >= 0 && currentIdx < sorted.length - 1
          ? sorted[currentIdx + 1]
          : null;
      const cancelledStep = sorted.find(
        (s) => s.category === StatusCategory.CANCELLED,
      );

      const options: Array<{
        value: string;
        label: string;
        isCompleted?: boolean;
      }> = [];
      if (nextStep) {
        options.push({
          value: nextStep.key,
          label: nextStep.name,
          isCompleted: nextStep.category === StatusCategory.COMPLETED,
        });
      }
      if (cancelledStep && cancelledStep.key !== nextStep?.key) {
        options.push({
          value: cancelledStep.key,
          label: cancelledStep.name,
          isCompleted: false,
        });
      }
      return options;
    }

    // Legacy fallback
    const legacyAllowed =
      TICKET_STATUS_TRANSITIONS[currentStatus as TicketStatus] || [];
    return legacyAllowed.map((st) => ({
      value: st,
      label: TICKET_STATUS_LABELS[st] || st,
      isCompleted: st === TicketStatus.DELIVERED,
    }));
  }, [workflow, currentStatus]);

  const selectedOption = allowedOptions.find((o) => o.value === selectedStatus);
  const missingPriceForDelivery =
    Boolean(selectedOption?.isCompleted) &&
    (price === undefined || price === null);

  const handleUpdate = () => {
    if (!selectedStatus) return;

    updateStatus(
      { id: ticketId, status: selectedStatus },
      {
        onSuccess: (updated) => {
          const updatedName =
            workflow?.statuses?.find(
              (s) => s.key.toLowerCase() === updated.status.toLowerCase(),
            )?.name ||
            TICKET_STATUS_LABELS[updated.status as TicketStatus] ||
            updated.status;

          toast.success(TICKET_DETAIL_COPY.UPDATE_STATUS_SUCCESS_TITLE, {
            description: `Status updated to ${updatedName}.`,
          });
          setSelectedStatus(null);
        },
        onError: (error) => {
          const errorCode = error.response?.data?.error?.code;
          if (errorCode === ErrorCode.PRICE_REQUIRED_FOR_DELIVERY) {
            toast.error(TICKET_DETAIL_COPY.UPDATE_STATUS_ERROR_TITLE, {
              description: ErrorMessages[ErrorCode.PRICE_REQUIRED_FOR_DELIVERY],
            });
          } else if (errorCode === ErrorCode.INVALID_STATUS_TRANSITION) {
            toast.error(TICKET_DETAIL_COPY.UPDATE_STATUS_ERROR_TITLE, {
              description: ErrorMessages[ErrorCode.INVALID_STATUS_TRANSITION],
            });
          } else {
            toast.error(TICKET_DETAIL_COPY.UPDATE_STATUS_ERROR_TITLE, {
              description:
                error.response?.data?.error?.message ||
                'Failed to update status. Please try again.',
            });
          }
        },
      },
    );
  };

  if (allowedOptions.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        {TICKET_DETAIL_COPY.FINAL_STATUS_NOTICE}
      </div>
    );
  }

  return (
    <div className={compact ? 'space-y-1' : 'space-y-2.5'}>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className={compact ? 'w-full min-w-[150px]' : 'w-full sm:w-56'}>
          <Select
            value={selectedStatus}
            onValueChange={(val) => setSelectedStatus(val)}
          >
            <SelectTrigger className="w-full">
              <SelectValue
                placeholder={TICKET_DETAIL_COPY.UPDATE_STATUS_PLACEHOLDER}
              >
                {(val: string | null) => {
                  if (!val) return TICKET_DETAIL_COPY.UPDATE_STATUS_PLACEHOLDER;
                  const opt = allowedOptions.find((o) => o.value === val);
                  return opt ? opt.label : val;
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {allowedOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          type="button"
          onClick={handleUpdate}
          disabled={!selectedStatus || missingPriceForDelivery || isPending}
          size={compact ? 'sm' : 'default'}
        >
          {isPending
            ? TICKET_DETAIL_COPY.UPDATE_STATUS_PENDING
            : TICKET_DETAIL_COPY.UPDATE_STATUS_BUTTON}
        </Button>
      </div>

      {missingPriceForDelivery && (
        <p className="text-xs text-destructive">
          {TICKET_DETAIL_COPY.PRICE_REQUIRED_FOR_DELIVERY_NOTICE}
        </p>
      )}
    </div>
  );
}

