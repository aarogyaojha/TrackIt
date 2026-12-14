import { z } from 'zod';
import { MAX_TICKET_PRICE, PAYMENT_FORM_COPY } from '../tickets.constants';

function isValidMoneyInput(value: string): boolean {
  const normalized = value.trim();
  if (!normalized) return false;

  const amount = Number(normalized);
  const decimals = normalized.split('.')[1];
  return (
    Number.isFinite(amount) &&
    amount >= 0 &&
    amount <= MAX_TICKET_PRICE &&
    (decimals === undefined || decimals.length <= 2)
  );
}

export function parseCurrentAmount(value: string): number | null {
  if (!value.trim()) return null;
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}

export const paymentEditSchema = z
  .object({
    price: z
      .string()
      .refine(isValidMoneyInput, PAYMENT_FORM_COPY.INVALID_PRICE),
    paidAmount: z
      .string()
      .refine(isValidMoneyInput, PAYMENT_FORM_COPY.INVALID_PAID_AMOUNT),
  })
  .superRefine((values, context) => {
    if (
      !isValidMoneyInput(values.price) ||
      !isValidMoneyInput(values.paidAmount)
    )
      return;
    if (Number(values.paidAmount) > Number(values.price)) {
      context.addIssue({
        code: 'custom',
        path: ['paidAmount'],
        message: PAYMENT_FORM_COPY.PAID_EXCEEDS_PRICE,
      });
    }
  });

export type PaymentEditFormValues = z.infer<typeof paymentEditSchema>;

export function parseMoneyInput(value: string): number | null {
  const normalized = value.trim();
  if (!isValidMoneyInput(normalized)) return null;
  return Math.round((Number(normalized) + Number.EPSILON) * 100) / 100;
}
