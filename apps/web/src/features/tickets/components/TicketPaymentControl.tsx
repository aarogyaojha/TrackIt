'use client';

import * as React from 'react';
import { PaymentStatus } from '@trackit/types';
import { BanknoteIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { formatCurrency } from '@/lib/utils';
import { useUpdateTicketPayment } from '../api/useUpdateTicketPayment';
import { Ticket } from '../api/types';
import {
  PAYMENT_STATUS_LABELS,
  TICKET_PAYMENT_COPY,
} from '../tickets.constants';
import { PaymentStatusBadge } from './PaymentStatusBadge';

export interface TicketPaymentControlProps {
  ticket: Ticket;
  compact?: boolean;
}

const PAYMENT_OPTIONS: PaymentStatus[] = [
  PaymentStatus.UNPAID,
  PaymentStatus.PARTIAL,
  PaymentStatus.PAID,
];

function roundTwoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}

export function TicketPaymentControl({ ticket, compact = false }: TicketPaymentControlProps) {
  const { canManageTicketPayment } = usePermissions();
  const { mutate: updatePayment, isPending } = useUpdateTicketPayment();

  const [draft, setDraft] = React.useState<{
    priceInput: string;
    paymentStatus: PaymentStatus;
    paidAmountInput: string;
  } | null>(null);

  const serverPriceInput =
    ticket.price !== null && ticket.price !== undefined
      ? String(ticket.price)
      : '';
  const serverPaymentStatus = ticket.paymentStatus || PaymentStatus.UNPAID;
  const serverPaidAmountInput =
    ticket.paidAmount !== undefined && ticket.paidAmount !== null
      ? String(ticket.paidAmount)
      : '0';

  const priceInput = draft ? draft.priceInput : serverPriceInput;
  const paymentStatus = draft ? draft.paymentStatus : serverPaymentStatus;
  const paidAmountInput = draft ? draft.paidAmountInput : serverPaidAmountInput;

  const parsedPrice = priceInput.trim() === '' ? null : Number(priceInput);
  const isValidPrice =
    parsedPrice !== null && !Number.isNaN(parsedPrice) && parsedPrice >= 0;

  const parsedPaidAmount =
    paidAmountInput.trim() === '' ? 0 : Number(paidAmountInput);

  const handleStatusSelect = (nextStatus: PaymentStatus) => {
    let nextPaidAmount = paidAmountInput;
    if (nextStatus === PaymentStatus.UNPAID) {
      nextPaidAmount = '0';
    } else if (nextStatus === PaymentStatus.PARTIAL) {
      if (isValidPrice && parsedPrice !== null) {
        nextPaidAmount = String(roundTwoDecimals(parsedPrice / 2));
      }
    } else if (nextStatus === PaymentStatus.PAID) {
      if (isValidPrice && parsedPrice !== null) {
        nextPaidAmount = String(roundTwoDecimals(parsedPrice));
      }
    }

    setDraft({
      priceInput,
      paymentStatus: nextStatus,
      paidAmountInput: nextPaidAmount,
    });
  };

  const handlePriceChange = (val: string) => {
    const num = val.trim() === '' ? null : Number(val);
    let nextPaidAmount = paidAmountInput;
    if (num !== null && !Number.isNaN(num) && num >= 0) {
      if (paymentStatus === PaymentStatus.PAID) {
        nextPaidAmount = String(roundTwoDecimals(num));
      } else if (paymentStatus === PaymentStatus.PARTIAL) {
        nextPaidAmount = String(roundTwoDecimals(num / 2));
      }
    }

    setDraft({
      priceInput: val,
      paymentStatus,
      paidAmountInput: nextPaidAmount,
    });
  };

  const handlePaidAmountChange = (val: string) => {
    setDraft({
      priceInput,
      paymentStatus,
      paidAmountInput: val,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPrice || parsedPrice === null) {
      toast.error(TICKET_PAYMENT_COPY.ERROR_TITLE, {
        description: TICKET_PAYMENT_COPY.PRICE_REQUIRED_BEFORE_DELIVERY_HINT,
      });
      return;
    }

    const payload: {
      id: string;
      price: number;
      paymentStatus: PaymentStatus;
      paidAmount?: number;
    } = {
      id: ticket.id,
      price: roundTwoDecimals(parsedPrice),
      paymentStatus,
    };

    if (
      paymentStatus === PaymentStatus.PARTIAL &&
      !Number.isNaN(parsedPaidAmount)
    ) {
      payload.paidAmount = roundTwoDecimals(parsedPaidAmount);
    }

    updatePayment(payload, {
      onSuccess: () => {
        setDraft(null);
        toast.success(TICKET_PAYMENT_COPY.SUCCESS_TITLE, {
          description: TICKET_PAYMENT_COPY.SUCCESS_DESCRIPTION,
        });
      },
      onError: (error) => {
        toast.error(TICKET_PAYMENT_COPY.ERROR_TITLE, {
          description:
            error.response?.data?.error?.message ||
            'Failed to update pricing and payment.',
        });
      },
    });
  };

  const balanceDue =
    ticket.price !== null && ticket.price !== undefined
      ? Math.max(0, roundTwoDecimals(ticket.price - (ticket.paidAmount ?? 0)))
      : null;

  if (compact) {
    return canManageTicketPayment ? (
      <form onSubmit={handleSave} className="min-w-0 flex-1 space-y-2">
        <div className="space-y-1.5">
          <Label htmlFor={`ticket-price-${ticket.id}`} className="text-xs font-medium">
            {TICKET_PAYMENT_COPY.PRICE_LABEL}
          </Label>
          <div className="flex items-center gap-2">
            <Input
              id={`ticket-price-${ticket.id}`}
              type="number"
              min="0"
              step="0.01"
              placeholder={TICKET_PAYMENT_COPY.PRICE_PLACEHOLDER}
              value={priceInput}
              onChange={(event) => handlePriceChange(event.target.value)}
              disabled={isPending}
              className="h-9 min-w-0"
            />
            <Button type="submit" size="sm" disabled={!isValidPrice || isPending}>
              {isPending
                ? TICKET_PAYMENT_COPY.SAVE_PRICE_PENDING
                : TICKET_PAYMENT_COPY.SAVE_PRICE_BUTTON}
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-foreground">
            {TICKET_PAYMENT_COPY.PAYMENT_STATUS_LABEL}
          </span>
          <div className="inline-flex flex-wrap gap-1.5">
            {PAYMENT_OPTIONS.map((option) => (
              <Button
                key={option}
                type="button"
                size="sm"
                variant={paymentStatus === option ? 'default' : 'outline'}
                disabled={isPending}
                onClick={() => handleStatusSelect(option)}
              >
                {PAYMENT_STATUS_LABELS[option]}
              </Button>
            ))}
          </div>
        </div>

        {paymentStatus === PaymentStatus.PARTIAL && (
          <div className="space-y-1.5">
            <Label
              htmlFor={`ticket-paid-amount-${ticket.id}`}
              className="text-xs font-medium"
            >
              {TICKET_PAYMENT_COPY.PAID_AMOUNT_LABEL}
            </Label>
            <Input
              id={`ticket-paid-amount-${ticket.id}`}
              type="number"
              min="0"
              step="0.01"
              placeholder={TICKET_PAYMENT_COPY.PAID_AMOUNT_PLACEHOLDER}
              value={paidAmountInput}
              onChange={(event) => handlePaidAmountChange(event.target.value)}
              disabled={isPending}
              className="h-9"
            />
            <p className="text-[11px] text-muted-foreground">
              {TICKET_PAYMENT_COPY.HALF_HINT}
            </p>
          </div>
        )}
      </form>
    ) : (
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{TICKET_PAYMENT_COPY.PRICE_LABEL}</p>
        <p className="text-sm font-semibold tabular-nums text-foreground">
          {ticket.price !== null && ticket.price !== undefined
            ? formatCurrency(ticket.price)
            : TICKET_PAYMENT_COPY.UNPRICED_LABEL}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <BanknoteIcon className="size-4 text-primary" />
            {TICKET_PAYMENT_COPY.SECTION_TITLE}
          </h4>
          <p className="text-xs text-muted-foreground mt-0.5">
            {TICKET_PAYMENT_COPY.SECTION_DESCRIPTION}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {ticket.price !== null && ticket.price !== undefined
              ? formatCurrency(ticket.price)
              : TICKET_PAYMENT_COPY.UNPRICED_LABEL}
          </span>
          <PaymentStatusBadge status={ticket.paymentStatus} />
        </div>
      </div>

      {ticket.price === null || ticket.price === undefined ? (
        <div className="rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground">
          {TICKET_PAYMENT_COPY.PRICE_REQUIRED_BEFORE_DELIVERY_HINT}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3 rounded-lg border border-border bg-muted/20 p-3 text-xs">
          <div>
            <p className="text-muted-foreground">{TICKET_PAYMENT_COPY.PRICE_LABEL}</p>
            <p className="font-semibold text-sm text-foreground tabular-nums mt-0.5">
              {formatCurrency(ticket.price)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">{TICKET_PAYMENT_COPY.PAID_AMOUNT_LABEL}</p>
            <p className="font-semibold text-sm text-foreground tabular-nums mt-0.5">
              {formatCurrency(ticket.paidAmount ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">{TICKET_PAYMENT_COPY.BALANCE_DUE_LABEL}</p>
            <p className="font-semibold text-sm text-foreground tabular-nums mt-0.5">
              {formatCurrency(balanceDue)}
            </p>
          </div>
        </div>
      )}

      {canManageTicketPayment ? (
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="ticket-price-input" className="text-xs font-medium">
                {TICKET_PAYMENT_COPY.PRICE_LABEL}
              </Label>
              <Input
                id="ticket-price-input"
                type="number"
                min="0"
                step="0.01"
                placeholder={TICKET_PAYMENT_COPY.PRICE_PLACEHOLDER}
                value={priceInput}
                onChange={(e) => handlePriceChange(e.target.value)}
                disabled={isPending}
              />
            </div>

            {paymentStatus === PaymentStatus.PARTIAL && (
              <div className="space-y-1.5">
                <Label
                  htmlFor="ticket-paid-amount-input"
                  className="text-xs font-medium"
                >
                  {TICKET_PAYMENT_COPY.PAID_AMOUNT_LABEL}
                </Label>
                <Input
                  id="ticket-paid-amount-input"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder={TICKET_PAYMENT_COPY.PAID_AMOUNT_PLACEHOLDER}
                  value={paidAmountInput}
                  onChange={(e) => handlePaidAmountChange(e.target.value)}
                  disabled={isPending}
                />
                <p className="text-[11px] text-muted-foreground">
                  {TICKET_PAYMENT_COPY.HALF_HINT}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5">
              <span className="text-xs font-medium text-foreground block">
                {TICKET_PAYMENT_COPY.PAYMENT_STATUS_LABEL}
              </span>
              <div className="inline-flex flex-wrap gap-1.5">
                {PAYMENT_OPTIONS.map((option) => {
                  const isActive = paymentStatus === option;
                  return (
                    <Button
                      key={option}
                      type="button"
                      size="sm"
                      variant={isActive ? 'default' : 'outline'}
                      disabled={isPending}
                      onClick={() => handleStatusSelect(option)}
                    >
                      {PAYMENT_STATUS_LABELS[option]}
                    </Button>
                  );
                })}
              </div>
            </div>

            <Button
              type="submit"
              disabled={!isValidPrice || isPending}
              className="sm:self-end"
            >
              {isPending
                ? TICKET_PAYMENT_COPY.SAVE_PENDING
                : TICKET_PAYMENT_COPY.SAVE_BUTTON}
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-xs text-muted-foreground">
          {TICKET_PAYMENT_COPY.READ_ONLY_NOTICE}
        </p>
      )}
    </div>
  );
}
