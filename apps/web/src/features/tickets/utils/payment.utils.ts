import { PaymentStatus } from '@trackit/types';

export function derivePaymentStatus(
  price: number,
  paidAmount: number,
): PaymentStatus {
  if (paidAmount <= 0) return PaymentStatus.UNPAID;
  if (price > 0 && paidAmount >= price) return PaymentStatus.PAID;
  return PaymentStatus.PARTIAL;
}

export function calculateBalance(price: number, paidAmount: number): number {
  return Math.max(price - paidAmount, 0);
}

export function formatPaymentCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'NPR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}
