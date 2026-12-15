'use client';

import * as React from 'react';
import { StatusCategory, TicketStatus } from '@trackit/types';
import { ArrowRightIcon, BanIcon, InfoIcon } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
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

const STATUS_CONTROL_TAP_TARGET = 'h-11 min-h-11 sm:h-11 sm:min-h-11';

interface StatusOption {
  value: string;
  label: string;
  isCompleted: boolean;
}

export function StatusUpdateControl({
  ticketId,
  currentStatus,
  workflowId,
  price,
  compact = false,
}: StatusUpdateControlProps) {
  const [cancelDialogOpen, setCancelDialogOpen] = React.useState(false);
  const { mutate: updateStatus, isPending } = useUpdateTicketStatus();
  const { data: workflow } = useWorkflow(workflowId);

  const { nextOption, cancelOption } = React.useMemo(() => {
    if (workflow?.statuses && workflow.statuses.length > 0) {
      const sorted = [...workflow.statuses].sort((a, b) => a.order - b.order);
      const currentItem = sorted.find(
        (status) => status.key.toLowerCase() === currentStatus.toLowerCase(),
      );
      const cancelStatus = sorted.find(
        (status) => status.category === StatusCategory.CANCELLED,
      );

      if (!currentItem) {
        const first = sorted[0];
        return {
          nextOption: {
            value: first.key,
            label: first.name,
            isCompleted: first.category === StatusCategory.COMPLETED,
          },
          cancelOption: cancelStatus
            ? {
                value: cancelStatus.key,
                label: cancelStatus.name,
                isCompleted: false,
              }
            : undefined,
        };
      }

      if (
        currentItem.category === StatusCategory.COMPLETED ||
        currentItem.category === StatusCategory.CANCELLED
      ) {
        return { nextOption: undefined, cancelOption: undefined };
      }

      const currentIndex = sorted.findIndex(
        (status) => status.key === currentItem.key,
      );
      const nextCandidate =
        currentIndex >= 0 ? sorted[currentIndex + 1] : undefined;
      const next =
        nextCandidate?.category === StatusCategory.CANCELLED
          ? undefined
          : nextCandidate;

      return {
        nextOption: next
          ? {
              value: next.key,
              label: next.name,
              isCompleted: next.category === StatusCategory.COMPLETED,
            }
          : undefined,
        cancelOption:
          cancelStatus && cancelStatus.key !== next?.key
            ? {
                value: cancelStatus.key,
                label: cancelStatus.name,
                isCompleted: false,
              }
            : undefined,
      };
    }

    const fallbackTransitions =
      TICKET_STATUS_TRANSITIONS[currentStatus as TicketStatus] || [];
    const nextStatus = fallbackTransitions.find(
      (status) => status !== TicketStatus.CANCELLED,
    );
    const canCancel = fallbackTransitions.includes(TicketStatus.CANCELLED);

    return {
      nextOption: nextStatus
        ? {
            value: nextStatus,
            label: TICKET_STATUS_LABELS[nextStatus] || nextStatus,
            isCompleted: nextStatus === TicketStatus.DELIVERED,
          }
        : undefined,
      cancelOption: canCancel
        ? {
            value: TicketStatus.CANCELLED,
            label: TICKET_STATUS_LABELS[TicketStatus.CANCELLED],
            isCompleted: false,
          }
        : undefined,
    };
  }, [workflow, currentStatus]);

  const missingPriceForDelivery =
    Boolean(nextOption?.isCompleted) && (price === undefined || price === null);

  const handleUpdate = (option: StatusOption) => {
    updateStatus(
      { id: ticketId, status: option.value },
      {
        onSuccess: (updated) => {
          const updatedName =
            workflow?.statuses?.find(
              (status) =>
                status.key.toLowerCase() === updated.status.toLowerCase(),
            )?.name ||
            TICKET_STATUS_LABELS[updated.status as TicketStatus] ||
            updated.status;

          toast.success(TICKET_DETAIL_COPY.UPDATE_STATUS_SUCCESS_TITLE, {
            description: TICKET_DETAIL_COPY.STATUS_UPDATED_TO.replace(
              '{status}',
              updatedName,
            ),
          });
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
                TICKET_DETAIL_COPY.UPDATE_STATUS_FAILED_DESCRIPTION,
            });
          }
        },
      },
    );
  };

  if (!nextOption && !cancelOption) {
    return (
      <div className="flex items-start gap-2 text-sm leading-5 text-muted-foreground">
        <InfoIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        {TICKET_DETAIL_COPY.FINAL_STATUS_NOTICE}
      </div>
    );
  }

  return (
    <div
      className={
        compact
          ? 'ticket-card-status-control min-w-0 space-y-1'
          : 'space-y-2.5'
      }
    >
      <div
        className={
          compact
            ? 'ticket-card-status-buttons flex flex-wrap items-center gap-2'
            : 'flex flex-wrap items-center gap-2'
        }
      >
        {nextOption && (
          <Button
            type="button"
            onClick={() => handleUpdate(nextOption)}
            disabled={missingPriceForDelivery || isPending}
            variant="tonal"
            size={compact ? 'sm' : 'default'}
            className={`${STATUS_CONTROL_TAP_TARGET} ${compact ? 'ticket-card-advance min-w-0 flex-1' : ''}`}
          >
            <ArrowRightIcon className="mr-1.5 size-4" />
            {isPending
              ? TICKET_DETAIL_COPY.UPDATE_STATUS_PENDING
              : TICKET_DETAIL_COPY.ADVANCE_TO_STATUS.replace(
                  '{status}',
                  nextOption.label,
                )}
          </Button>
        )}
        {cancelOption && (
          <Button
            type="button"
            variant="destructive-subtle"
            onClick={() => setCancelDialogOpen(true)}
            disabled={isPending}
            size={compact ? 'sm' : 'default'}
            className={STATUS_CONTROL_TAP_TARGET}
          >
            <BanIcon className="mr-1.5 size-4" />
            {TICKET_DETAIL_COPY.CANCEL_TICKET}
          </Button>
        )}
      </div>

      {missingPriceForDelivery && (
        <p className="text-xs text-destructive">
          {TICKET_DETAIL_COPY.PRICE_REQUIRED_FOR_DELIVERY_NOTICE}
        </p>
      )}

      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {TICKET_DETAIL_COPY.CANCEL_TICKET_DIALOG_TITLE}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {TICKET_DETAIL_COPY.CANCEL_TICKET_DIALOG_DESCRIPTION}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending} className={STATUS_CONTROL_TAP_TARGET}>
              {TICKET_DETAIL_COPY.KEEP_TICKET}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isPending}
              className={`${STATUS_CONTROL_TAP_TARGET} bg-destructive text-destructive-foreground hover:bg-destructive/90`}
              onClick={(event) => {
                event.preventDefault();
                if (cancelOption) handleUpdate(cancelOption);
                setCancelDialogOpen(false);
              }}
            >
              {TICKET_DETAIL_COPY.CONFIRM_CANCEL_TICKET}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
