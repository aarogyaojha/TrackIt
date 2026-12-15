'use client';

import * as React from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PaymentStatus } from '@trackit/types';
import { ErrorCode } from '@/constants/error-codes';
import { ErrorMessages } from '@/constants/error-messages';
import { usePermissions } from '@/features/auth/hooks/usePermissions';
import { useWorkflows } from '@/features/workflows/api/useWorkflows';
import { useCreateTicket } from '../api/useCreateTicket';
import {
  CreateTicketFormData,
  createTicketSchema,
} from '../schemas/create-ticket.schema';
import { CREATE_TICKET_COPY, PAYMENT_STATUS_LABELS } from '../tickets.constants';

export interface CreateTicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateTicketDialog({
  open,
  onOpenChange,
}: CreateTicketDialogProps) {
  const { mutate: createTicket, isPending } = useCreateTicket();
  const { data: workflows } = useWorkflows(true);
  const { canManageTicketPayment } = usePermissions();

  const form = useForm<CreateTicketFormData>({
    resolver: zodResolver(createTicketSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: {
      code: '',
      customerName: '',
      customerPhone: '',
      itemDescription: '',
      workflowId: undefined,
      price: '',
      paymentStatus: PaymentStatus.UNPAID,
      paidAmount: '',
    },
  });

  const [watchedPrice, watchedPaymentStatus] = useWatch({
    control: form.control,
    name: ['price', 'paymentStatus'],
  });
  const hasPrice =
    watchedPrice !== undefined &&
    watchedPrice.trim() !== '' &&
    !Number.isNaN(Number(watchedPrice)) &&
    Number(watchedPrice) >= 0;

  // Reset form when dialog closes or opens
  React.useEffect(() => {
    if (!open) {
      form.reset();
    }
  }, [open, form]);

  const onSubmit = (data: CreateTicketFormData) => {
    const parsedPrice =
      data.price && data.price.trim() !== '' ? Number(data.price) : undefined;
    const parsedPaidAmount =
      data.paidAmount && data.paidAmount.trim() !== ''
        ? Number(data.paidAmount)
        : undefined;

    createTicket(
      {
        code: data.code,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        itemDescription: data.itemDescription,
        workflowId: data.workflowId,
        ...(parsedPrice !== undefined ? { price: parsedPrice } : {}),
        ...(parsedPrice !== undefined && data.paymentStatus
          ? { paymentStatus: data.paymentStatus }
          : {}),
        ...(parsedPrice !== undefined &&
        data.paymentStatus === PaymentStatus.PARTIAL &&
        parsedPaidAmount !== undefined
          ? { paidAmount: parsedPaidAmount }
          : {}),
      },
      {
      onSuccess: (newTicket) => {
        toast.success(CREATE_TICKET_COPY.SUCCESS_TITLE, {
          description: `Ticket ${newTicket.code} created successfully.`,
        });
        onOpenChange(false);
        form.reset();
      },
      onError: (error) => {
        const errorCode = error.response?.data?.error?.code;

        if (errorCode === ErrorCode.TICKET_CODE_TAKEN) {
          toast.error(CREATE_TICKET_COPY.ERROR_TITLE, {
            description: ErrorMessages[ErrorCode.TICKET_CODE_TAKEN],
          });
        } else if (errorCode === ErrorCode.PLAN_LIMIT_EXCEEDED) {
          toast.error(CREATE_TICKET_COPY.ERROR_TITLE, {
            description: ErrorMessages[ErrorCode.PLAN_LIMIT_EXCEEDED],
          });
        } else {
          toast.error(CREATE_TICKET_COPY.ERROR_TITLE, {
            description:
              error.response?.data?.error?.message ||
              'Failed to create ticket. Please check your inputs and try again.',
          });
        }
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-0 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{CREATE_TICKET_COPY.DIALOG_TITLE}</DialogTitle>
          <DialogDescription>
            {CREATE_TICKET_COPY.DIALOG_DESCRIPTION}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-full min-w-0 space-y-4">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{CREATE_TICKET_COPY.CODE_LABEL}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={CREATE_TICKET_COPY.CODE_PLACEHOLDER}
                      disabled={isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="customerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{CREATE_TICKET_COPY.CUSTOMER_NAME_LABEL}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={CREATE_TICKET_COPY.CUSTOMER_NAME_PLACEHOLDER}
                      disabled={isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="customerPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{CREATE_TICKET_COPY.CUSTOMER_PHONE_LABEL}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={
                        CREATE_TICKET_COPY.CUSTOMER_PHONE_PLACEHOLDER
                      }
                      disabled={isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="itemDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{CREATE_TICKET_COPY.ITEM_DESCRIPTION_LABEL}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={
                        CREATE_TICKET_COPY.ITEM_DESCRIPTION_PLACEHOLDER
                      }
                      disabled={isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {workflows && workflows.length > 1 && (
              <FormField
                control={form.control}
                name="workflowId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {CREATE_TICKET_COPY.WORKFLOW_LABEL}{' '}
                      <span className="text-xs font-normal text-muted-foreground">
                        {CREATE_TICKET_COPY.OPTIONAL_LABEL}
                      </span>
                    </FormLabel>
                    <Select
                      value={field.value || ''}
                      onValueChange={field.onChange}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full min-w-0">
                          <SelectValue
                            placeholder={CREATE_TICKET_COPY.WORKFLOW_PLACEHOLDER}
                          >
                            {(val: string | null) => {
                              if (!val) {
                                return (
                                  <span className="text-placeholder">
                                    {CREATE_TICKET_COPY.WORKFLOW_PLACEHOLDER}
                                  </span>
                                );
                              }
                              const wf = workflows.find((w) => w.id === val);
                              if (!wf) return null;
                              return `${wf.name}${
                                wf.isDefault
                                  ? ` ${CREATE_TICKET_COPY.DEFAULT_WORKFLOW_SUFFIX}`
                                  : ''
                              }`;
                            }}
                          </SelectValue>
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {workflows.map((wf) => (
                          <SelectItem key={wf.id} value={wf.id}>
                            {wf.name}{' '}
                            {wf.isDefault
                              ? CREATE_TICKET_COPY.DEFAULT_WORKFLOW_SUFFIX
                              : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            {canManageTicketPayment && (
              <div className="grid min-w-0 grid-cols-1 gap-4 pt-1">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {CREATE_TICKET_COPY.PRICE_LABEL}{' '}
                        <span className="text-xs font-normal text-muted-foreground">
                          {CREATE_TICKET_COPY.OPTIONAL_LABEL}
                        </span>
                      </FormLabel>
                      <div className="relative w-full min-w-0">
                        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs text-muted-foreground">
                          {CREATE_TICKET_COPY.CURRENCY_PREFIX}
                        </span>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            placeholder={CREATE_TICKET_COPY.PRICE_PLACEHOLDER}
                            disabled={isPending}
                            className="pl-12 text-right tabular-nums"
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              const num = Number(e.target.value);
                              if (
                                !Number.isNaN(num) &&
                                num > 0 &&
                                form.getValues('paymentStatus') === PaymentStatus.PARTIAL
                              ) {
                                form.setValue(
                                  'paidAmount',
                                  String(Math.round((num / 2) * 100) / 100),
                                );
                              }
                            }}
                          />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {hasPrice && (
                  <FormField
                    control={form.control}
                    name="paymentStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {CREATE_TICKET_COPY.PAYMENT_STATUS_LABEL}
                        </FormLabel>
                        <Select
                          value={field.value || PaymentStatus.UNPAID}
                          onValueChange={(val) => {
                            const status = val as PaymentStatus;
                            field.onChange(status);
                            const p = Number(form.getValues('price'));
                            if (status === PaymentStatus.PARTIAL && !Number.isNaN(p) && p > 0) {
                              form.setValue(
                                'paidAmount',
                                String(Math.round((p / 2) * 100) / 100),
                              );
                            } else {
                              form.setValue('paidAmount', '');
                            }
                          }}
                        >
                          <FormControl>
                            <SelectTrigger className="w-full min-w-0">
                              <SelectValue>
                                {(val: string | null) =>
                                  val
                                    ? PAYMENT_STATUS_LABELS[val as PaymentStatus] || val
                                    : ''
                                }
                              </SelectValue>
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.values(PaymentStatus).map((st) => (
                              <SelectItem key={st} value={st}>
                                {PAYMENT_STATUS_LABELS[st]}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {hasPrice && watchedPaymentStatus === PaymentStatus.PARTIAL && (
                  <FormField
                    control={form.control}
                    name="paidAmount"
                    render={({ field }) => (
                      <FormItem className="min-w-0">
                        <FormLabel>
                          {CREATE_TICKET_COPY.PAID_AMOUNT_LABEL}
                        </FormLabel>
                        <div className="relative w-full min-w-0">
                          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs text-muted-foreground">
                            {CREATE_TICKET_COPY.CURRENCY_PREFIX}
                          </span>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              placeholder={CREATE_TICKET_COPY.PRICE_PLACEHOLDER}
                              disabled={isPending}
                              className="pl-12 text-right tabular-nums"
                              {...field}
                            />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            )}

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                {CREATE_TICKET_COPY.CANCEL_BUTTON}
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending
                  ? CREATE_TICKET_COPY.SUBMIT_BUTTON_PENDING
                  : CREATE_TICKET_COPY.SUBMIT_BUTTON}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
