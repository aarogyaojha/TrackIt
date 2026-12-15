import { PaymentStatus } from '@trackit/types';
import {
  calculateBalance,
  derivePaymentStatus,
  formatPaymentCurrency,
} from './payment.utils';

describe('payment utilities', () => {
  it('treats zero price and zero paid as not paid', () => {
    expect(derivePaymentStatus(0, 0)).toBe(PaymentStatus.UNPAID);
    expect(calculateBalance(0, 0)).toBe(0);
  });

  it('derives paid in full when the paid amount exceeds the price and clamps balance', () => {
    expect(derivePaymentStatus(100, 110)).toBe(PaymentStatus.PAID);
    expect(calculateBalance(100, 110)).toBe(0);
  });

  it('handles decimal prices and balances', () => {
    expect(derivePaymentStatus(99.99, 99.99)).toBe(PaymentStatus.PAID);
    expect(calculateBalance(99.99, 40.25)).toBeCloseTo(59.74);
    expect(formatPaymentCurrency(1250)).toContain('1,250');
  });

  it('treats a custom partial amount as partial even when it is not half', () => {
    expect(derivePaymentStatus(100, 30)).toBe(PaymentStatus.PARTIAL);
    expect(calculateBalance(100, 30)).toBe(70);
  });
});
