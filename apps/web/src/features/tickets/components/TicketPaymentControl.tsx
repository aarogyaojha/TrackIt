'use client';

import * as React from 'react';
import { PaymentStatus } from '@trackit/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircleIcon, BanknoteIcon, CheckIcon } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { useUpdateTicketPayment } from '../api/useUpdateTicketPayment';
import { Ticket } from '../api/types';
import {
  PAYMENT_FORM_COPY,
  PAYMENT_STATUS_LABELS,
  TICKET_PAYMENT_COPY,
} from '../tickets.constants';
import {
  PaymentEditFormValues,
  parseCurrentAmount,
  parseMoneyInput,
  paymentEditSchema,
} from '../schemas/payment-edit.schema';
import {
  calculateBalance,
  derivePaymentStatus,
  formatPaymentCurrency,
} from '../utils/payment.utils';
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

function getSavedValues(
  price: Ticket['price'],
  paidAmount: Ticket['paidAmount'],
): PaymentEditFormValues {
  return {
    price: price === null || price === undefined ? '' : String(price),
    paidAmount: String(paidAmount ?? 0),
  };
}

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function TicketPaymentControl({
  ticket,
  compact = false,
}: TicketPaymentControlProps) {
  const { canManageTicketPayment } = usePermissions();
  const { mutate: updatePayment, isPending } = useUpdateTicketPayment();
  const [autoFilledStatus, setAutoFilledStatus] =
    React.useState<PaymentStatus | null>(null);
  const defaults = React.useMemo(
    () => getSavedValues(ticket.price, ticket.paidAmount),
    [ticket.price, ticket.paidAmount],
  );
  const lastServerValues = React.useRef(defaults);
  const form = useForm<PaymentEditFormValues>({
    resolver: zodResolver(paymentEditSchema),
    defaultValues: defaults,
    mode: 'onChange',
  });
  const {
    control,
    register,
    setValue,
    reset,
    resetField,
    handleSubmit,
    trigger,
    formState,
  } = form;
  const [priceInput, paidAmountInput] = useWatch({
    control,
    name: ['price', 'paidAmount'],
  });

  React.useEffect(() => {
    if (
      lastServerValues.current.price === defaults.price &&
      lastServerValues.current.paidAmount === defaults.paidAmount
    )
      return;

    lastServerValues.current = defaults;
    if (!formState.isDirty) reset(defaults);
  }, [defaults, formState.isDirty, reset]);

  const parsedPrice = parseCurrentAmount(priceInput ?? '');
  const parsedPaidAmount = parseCurrentAmount(paidAmountInput ?? '');
  const resolvedPrice = parsedPrice ?? 0;
  const resolvedPaidAmount = parsedPaidAmount ?? 0;
  const paymentStatus = derivePaymentStatus(resolvedPrice, resolvedPaidAmount);
  const balance = calculateBalance(resolvedPrice, resolvedPaidAmount);
  const priceField = register('price');
  const paidAmountField = register('paidAmount');
  const changedFieldClass = 'bg-primary/5 ring-1 ring-primary/20';

  const resetPriceFieldOnEscape = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setAutoFilledStatus(null);
      resetField('price');
      void trigger('paidAmount');
    }
  };

  const resetPaidFieldOnEscape = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setAutoFilledStatus(null);
      resetField('paidAmount');
      void trigger('paidAmount');
    }
  };

  const handlePriceChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    priceField.onChange(event);
    const autoStatus = autoFilledStatus;
    const nextPrice = parseCurrentAmount(event.currentTarget.value);
    if (autoStatus !== null && nextPrice !== null) {
      const nextPaid =
        autoStatus === PaymentStatus.UNPAID
          ? 0
          : autoStatus === PaymentStatus.PARTIAL
            ? roundCurrency(nextPrice / 2)
            : nextPrice;
      setValue('paidAmount', String(nextPaid), {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      });
    }
    void trigger();
  };

  const handlePaidAmountChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setAutoFilledStatus(null);
    paidAmountField.onChange(event);
    void trigger();
  };

  const handlePaymentShortcut = (status: PaymentStatus) => {
    setAutoFilledStatus(status);
    const amount =
      status === PaymentStatus.UNPAID
        ? 0
        : status === PaymentStatus.PARTIAL
          ? roundCurrency(resolvedPrice / 2)
          : resolvedPrice;
    setValue('paidAmount', String(amount), {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
    void trigger();
  };

  const onSubmit = (values: PaymentEditFormValues) => {
    const price = parseMoneyInput(values.price);
    const paidAmount = parseMoneyInput(values.paidAmount);
    if (price === null || paidAmount === null) return;

    updatePayment(
      {
        id: ticket.id,
        price,
        paidAmount,
        paymentStatus: derivePaymentStatus(price, paidAmount),
      },
      {
        onSuccess: (savedTicket) => {
          reset(getSavedValues(savedTicket.price, savedTicket.paidAmount));
          setAutoFilledStatus(null);
          toast.success(TICKET_PAYMENT_COPY.SUCCESS_TITLE);
        },
        onError: (error) => {
          toast.error(TICKET_PAYMENT_COPY.ERROR_TITLE, {
            description:
              error.response?.data?.error?.message ||
              TICKET_PAYMENT_COPY.ERROR_DESCRIPTION,
          });
        },
      },
    );
  };

  if (!canManageTicketPayment) {
    const savedPrice = ticket.price ?? 0;
    const savedPaid = ticket.paidAmount ?? 0;
    const savedStatus = derivePaymentStatus(savedPrice, savedPaid);
    return (
      <div className="space-y-4">
        <div className="ticket-card-payment-fields">
          <div className="min-w-0 space-y-1.5">
            <p className="text-xs text-muted-foreground">
              {TICKET_PAYMENT_COPY.PRICE_LABEL}
            </p>
            <p className="text-sm font-semibold tabular-nums text-foreground">
              {ticket.price === null || ticket.price === undefined
                ? TICKET_PAYMENT_COPY.UNPRICED_LABEL
                : formatPaymentCurrency(ticket.price)}
            </p>
          </div>
          <div className="min-w-0 space-y-1.5">
            <p className="text-xs text-muted-foreground">
              {TICKET_PAYMENT_COPY.PAID_AMOUNT_LABEL}
            </p>
            <p className="text-right text-sm font-semibold tabular-nums text-foreground">
              {formatPaymentCurrency(savedPaid)}
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-foreground">
            {PAYMENT_FORM_COPY.BALANCE}:{' '}
            {formatPaymentCurrency(calculateBalance(savedPrice, savedPaid))}
          </p>
          <PaymentStatusBadge status={savedStatus} />
        </div>
        <p className="min-h-4 text-xs text-muted-foreground">
          {TICKET_PAYMENT_COPY.READ_ONLY_NOTICE}
        </p>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className={compact ? 'flex flex-col gap-4' : 'space-y-4'}
    >
      {!compact && (
        <div>
          <h4 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <BanknoteIcon className="size-4 text-muted-foreground" />
            {TICKET_PAYMENT_COPY.SECTION_TITLE}
          </h4>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {TICKET_PAYMENT_COPY.SECTION_DESCRIPTION}
          </p>
        </div>
      )}

      <div className={compact ? 'ticket-card-payment-fields' : 'space-y-4'}>
        <div className="min-w-0 space-y-1.5">
          <Label
            htmlFor={`ticket-price-${ticket.id}`}
            className="text-xs font-medium"
          >
            {TICKET_PAYMENT_COPY.PRICE_LABEL}
          </Label>
          <div className="relative w-full">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs text-muted-foreground">
              {PAYMENT_FORM_COPY.CURRENCY_PREFIX}
            </span>
            <Input
              {...priceField}
              id={`ticket-price-${ticket.id}`}
              aria-label={PAYMENT_FORM_COPY.PRICE_ARIA_LABEL}
              aria-describedby={`ticket-price-error-${ticket.id}`}
              aria-invalid={Boolean(formState.errors.price)}
              inputMode="decimal"
              autoComplete="off"
              disabled={isPending}
              onChange={handlePriceChange}
              onFocus={(event) => event.currentTarget.select()}
              onKeyDown={resetPriceFieldOnEscape}
              className={`h-9 pl-12 text-right tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${formState.dirtyFields.price ? changedFieldClass : ''}`}
            />
          </div>
          <p
            id={`ticket-price-error-${ticket.id}`}
            className={`flex items-start gap-1 text-[11px] leading-4 text-destructive ${formState.errors.price ? '' : 'hidden'}`}
            role="alert"
          >
            <AlertCircleIcon
              aria-hidden="true"
              className="size-3.5 shrink-0"
            />
            {formState.errors.price?.message || '\u00a0'}
          </p>
        </div>

        <div className="min-w-0 space-y-1.5">
          <Label
            htmlFor={`ticket-paid-amount-${ticket.id}`}
            className="text-xs font-medium"
          >
            {TICKET_PAYMENT_COPY.PAID_AMOUNT_LABEL}
          </Label>
          <div className="relative w-full">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs text-muted-foreground">
              {PAYMENT_FORM_COPY.CURRENCY_PREFIX}
            </span>
            <Input
              {...paidAmountField}
              id={`ticket-paid-amount-${ticket.id}`}
              aria-label={PAYMENT_FORM_COPY.PAID_AMOUNT_ARIA_LABEL}
              aria-describedby={`ticket-paid-amount-error-${ticket.id}`}
              aria-invalid={Boolean(formState.errors.paidAmount)}
              inputMode="decimal"
              autoComplete="off"
              disabled={isPending}
              onChange={handlePaidAmountChange}
              onFocus={(event) => event.currentTarget.select()}
              onKeyDown={resetPaidFieldOnEscape}
              className={`h-9 pl-12 text-right tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none ${formState.dirtyFields.paidAmount ? changedFieldClass : ''}`}
            />
          </div>
          <p
            id={`ticket-paid-amount-error-${ticket.id}`}
            className={`flex items-start gap-1 text-[11px] leading-4 text-destructive ${formState.errors.paidAmount ? '' : 'hidden'}`}
            role="alert"
          >
            <AlertCircleIcon
              aria-hidden="true"
              className="size-3.5 shrink-0"
            />
            {formState.errors.paidAmount?.message || '\u00a0'}
          </p>
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="block text-xs font-medium text-foreground">
          {TICKET_PAYMENT_COPY.PAYMENT_STATUS_LABEL}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {PAYMENT_OPTIONS.map((option) => (
            <Button
              key={option}
              type="button"
              size="sm"
              variant={paymentStatus === option ? 'tonal' : 'outline'}
              className={
                paymentStatus === option ? 'border border-primary' : ''
              }
              aria-pressed={paymentStatus === option}
              disabled={isPending}
              onClick={() => handlePaymentShortcut(option)}
            >
              {paymentStatus === option && (
                <CheckIcon aria-hidden="true" className="size-3.5" />
              )}
              {PAYMENT_STATUS_LABELS[option]}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-foreground">
          {PAYMENT_FORM_COPY.BALANCE}: {formatPaymentCurrency(balance)}
        </p>
        <PaymentStatusBadge status={paymentStatus} />
      </div>

      {formState.isDirty && (
        <div className="space-y-2">
          <div className="text-[11px] text-muted-foreground" aria-live="polite">
            {PAYMENT_FORM_COPY.UNSAVED_CHANGES}
          </div>
          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-xs"
              disabled={isPending}
              onClick={() => {
                setAutoFilledStatus(null);
                reset(defaults);
              }}
            >
              {PAYMENT_FORM_COPY.RESET}
            </Button>
            <Button
              type="submit"
              size="sm"
              variant="secondary"
              className="h-8"
              disabled={!formState.isValid || isPending}
            >
              {isPending
                ? TICKET_PAYMENT_COPY.SAVE_PENDING
                : PAYMENT_FORM_COPY.SAVE}
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
