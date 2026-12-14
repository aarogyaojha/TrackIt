import { StatusCategory, TicketStatus } from '@trackit/types';

export type StatusTone =
  | 'received'
  | 'progress'
  | 'ready'
  | 'done'
  | 'cancelled';

const STATUS_TONE_BY_KEY: Record<string, StatusTone> = {
  [TicketStatus.RECEIVED]: 'received',
  [TicketStatus.DELIVERED]: 'done',
  [StatusCategory.INITIAL]: 'received',
  [StatusCategory.IN_PROGRESS]: 'progress',
  [StatusCategory.READY]: 'ready',
  [StatusCategory.COMPLETED]: 'done',
  [StatusCategory.CANCELLED]: 'cancelled',
};

const STATUS_TONE_BY_CATEGORY: Record<StatusCategory, StatusTone> = {
  [StatusCategory.INITIAL]: 'received',
  [StatusCategory.IN_PROGRESS]: 'progress',
  [StatusCategory.READY]: 'ready',
  [StatusCategory.COMPLETED]: 'done',
  [StatusCategory.CANCELLED]: 'cancelled',
};

export function getStatusTone(
  status: string,
  category?: StatusCategory,
): StatusTone | null {
  if (category) return STATUS_TONE_BY_CATEGORY[category];
  return STATUS_TONE_BY_KEY[status.trim().toUpperCase()] ?? null;
}
