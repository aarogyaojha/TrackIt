import { StatusCategory, TicketStatus } from '@trackit/types';
import { getStatusTone } from './status-tone';

describe('getStatusTone', () => {
  it('uses an explicit category before a legacy status key', () => {
    expect(getStatusTone(TicketStatus.RECEIVED, StatusCategory.READY)).toBe(
      'ready',
    );
  });

  it('maps legacy statuses and category keys', () => {
    expect(getStatusTone(TicketStatus.DELIVERED)).toBe('done');
    expect(getStatusTone(StatusCategory.CANCELLED)).toBe('cancelled');
  });

  it('returns null for unknown custom statuses without a category', () => {
    expect(getStatusTone('CUSTOM_REPAIR_STAGE')).toBeNull();
  });
});
