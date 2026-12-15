import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { StatusCategory, TicketStatus } from '@trackit/types';
import { AppException } from '../../common/exceptions/app.exception';
import { OrganizationsService } from '../organizations/organization.service';
import { SubscriptionsService } from '../subscriptions/subscription.service';
import { UsersService } from '../users/user.service';
import { WorkflowsService } from '../workflows/workflow.service';
import {
  computeCompletionRateMetric,
  computeKpiMetric,
  resolveAnalyticsRange,
  zonedMidnightToUtc,
} from './ticket-analytics.utils';
import { TicketsRepository } from './ticket.repository';
import { TicketsService } from './ticket.service';

describe('ticket-analytics.utils', () => {
  it('resolves Kathmandu midnight (UTC+5:45) accurately', () => {
    const utc = zonedMidnightToUtc('2026-12-15', 'Asia/Kathmandu');
    expect(utc.toISOString()).toBe('2026-12-14T18:15:00.000Z');
  });

  it('computes default 30-day range, previous period, and daily buckets', () => {
    const now = new Date('2026-12-15T12:00:00.000Z'); // 17:45 in Kathmandu on 2026-12-15
    const resolved = resolveAnalyticsRange({}, now);

    expect(resolved.timezone).toBe('Asia/Kathmandu');
    expect(resolved.to).toBe('2026-12-15');
    expect(resolved.from).toBe('2026-11-16');
    expect(resolved.previousFrom).toBe('2026-10-17');
    expect(resolved.previousTo).toBe('2026-11-15');
    expect(resolved.bucket).toBe('day');
    expect(resolved.bucketStarts).toHaveLength(30);
    expect(resolved.startUtc.toISOString()).toBe('2026-11-15T18:15:00.000Z');
    expect(resolved.endExclusiveUtc.toISOString()).toBe(
      '2026-12-15T18:15:00.000Z',
    );
  });

  it('auto-selects week buckets for ranges > 60 days and starts weeks on Sunday', () => {
    const resolved = resolveAnalyticsRange({
      from: '2026-09-17', // Thursday
      to: '2026-12-15', // Tuesday (90 days)
      timezone: 'Asia/Kathmandu',
    });

    expect(resolved.bucket).toBe('week');
    // 2026-09-17 is Thursday -> Sunday of that week is 2026-09-13
    expect(resolved.bucketStarts[0]).toBe('2026-09-13');
    // 2026-12-15 is Tuesday -> Sunday of that week is 2026-12-13
    expect(resolved.bucketStarts[resolved.bucketStarts.length - 1]).toBe(
      '2026-12-13',
    );
  });

  it('rejects ranges over 366 days, inverted ranges, invalid dates, and invalid timezones', () => {
    expect(() =>
      resolveAnalyticsRange({ from: '2025-12-14', to: '2026-12-15' }),
    ).toThrow(AppException);
    expect(() =>
      resolveAnalyticsRange({ from: '2026-12-16', to: '2026-12-15' }),
    ).toThrow(AppException);
    expect(() =>
      resolveAnalyticsRange({ from: '2026-02-30', to: '2026-03-01' }),
    ).toThrow(AppException);
    expect(() =>
      resolveAnalyticsRange({ timezone: 'Invalid/Zone' }),
    ).toThrow(AppException);
  });

  it('returns null delta when previous value is zero, never Infinity', () => {
    expect(computeKpiMetric(5, 0)).toEqual({
      current: 5,
      previous: 0,
      delta: null,
    });
    expect(computeKpiMetric(15, 10)).toEqual({
      current: 15,
      previous: 10,
      delta: 50,
    });
    expect(computeCompletionRateMetric(3, 6, 0, 0)).toEqual({
      current: 50,
      previous: 0,
      deltaPoints: null,
    });
    expect(computeCompletionRateMetric(3, 6, 1, 4)).toEqual({
      current: 50,
      previous: 25,
      deltaPoints: 25,
    });
  });
});

describe('TicketsService.getAnalytics', () => {
  let service: TicketsService;
  let ticketsRepository: { getAnalyticsRaw: jest.Mock };
  let workflowsService: { listByOrg: jest.Mock };

  const orgId = new Types.ObjectId().toString();
  const userId = new Types.ObjectId().toString();
  const workflowId = new Types.ObjectId();

  beforeEach(async () => {
    ticketsRepository = {
      getAnalyticsRaw: jest.fn(),
    };
    workflowsService = {
      listByOrg: jest.fn().mockResolvedValue([
        {
          _id: workflowId,
          statuses: [
            { key: 'custom_init', category: StatusCategory.INITIAL },
            { key: 'custom_done', category: StatusCategory.COMPLETED },
            { key: 'custom_cancel', category: StatusCategory.CANCELLED },
          ],
        },
      ]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TicketsService,
        { provide: TicketsRepository, useValue: ticketsRepository },
        { provide: OrganizationsService, useValue: {} },
        { provide: SubscriptionsService, useValue: {} },
        { provide: WorkflowsService, useValue: workflowsService },
        { provide: UsersService, useValue: {} },
      ],
    }).compile();

    service = module.get(TicketsService);
  });

  it('zero-fills empty buckets, deduplicates first completion per ticket, computes cohort rate, and omits collections without revenue permission', async () => {
    const ticketA = new Types.ObjectId();
    const ticketB = new Types.ObjectId();
    const ticketC = new Types.ObjectId();

    ticketsRepository.getAnalyticsRaw.mockResolvedValue({
      createdRows: [
        {
          _id: {
            bucketDate: new Date('2026-12-12T18:15:00.000Z'), // 2026-12-13 NPT
            isCurrent: true,
            workflowId,
            status: 'custom_done',
            statusCategory: StatusCategory.COMPLETED,
          },
          count: 2,
        },
        {
          _id: {
            bucketDate: new Date('2026-12-14T18:15:00.000Z'), // 2026-12-15 NPT
            isCurrent: true,
            workflowId: null,
            status: TicketStatus.RECEIVED,
            statusCategory: null,
          },
          count: 2,
        },
      ],
      statusHistoryEvents: [
        // ticketA enters COMPLETED twice in current period -> counted once
        {
          ticketId: ticketA,
          workflowId,
          status: 'custom_done',
          changedAt: new Date('2026-12-13T05:00:00.000Z'),
          bucketDate: new Date('2026-12-12T18:15:00.000Z'), // 2026-12-13 NPT
        },
        {
          ticketId: ticketA,
          workflowId,
          status: 'custom_done',
          changedAt: new Date('2026-12-14T05:00:00.000Z'),
          bucketDate: new Date('2026-12-13T18:15:00.000Z'), // 2026-12-14 NPT
        },
        // ticketB falls back to legacy DELIVERED enum
        {
          ticketId: ticketB,
          workflowId: null,
          status: TicketStatus.DELIVERED,
          changedAt: new Date('2026-12-15T05:00:00.000Z'),
          bucketDate: new Date('2026-12-14T18:15:00.000Z'), // 2026-12-15 NPT
        },
        // ticketC cancelled in current period
        {
          ticketId: ticketC,
          workflowId,
          status: 'custom_cancel',
          changedAt: new Date('2026-12-15T06:00:00.000Z'),
          bucketDate: new Date('2026-12-14T18:15:00.000Z'),
        },
      ],
      collectionRows: [],
      revenueAll: null,
      revenueOwn: null,
    });

    const result = await service.getAnalytics(
      orgId,
      userId,
      { from: '2026-12-13', to: '2026-12-15', bucket: 'day' },
      { hasRevenueAll: false, hasRevenueOwn: false },
    );

    expect(ticketsRepository.getAnalyticsRaw).toHaveBeenCalledWith(
      orgId,
      expect.objectContaining({
        includeRevenueAll: false,
        includeRevenueOwn: false,
        timezone: 'Asia/Kathmandu',
      }),
    );
    expect(result.collections).toBeUndefined();
    expect(result.revenue).toBeUndefined();
    expect(result.kpis.created).toEqual({ current: 4, previous: 0, delta: null });
    expect(result.kpis.completed).toEqual({
      current: 2,
      previous: 0,
      delta: null,
    });
    expect(result.kpis.cancelled).toEqual({
      current: 1,
      previous: 0,
      delta: null,
    });
    expect(result.kpis.completionRate).toEqual({
      current: 50,
      previous: 0,
      deltaPoints: null,
    });
    expect(result.series).toEqual([
      { bucketStart: '2026-12-13', created: 2, completed: 1 },
      { bucketStart: '2026-12-14', created: 0, completed: 0 },
      { bucketStart: '2026-12-15', created: 2, completed: 1 },
    ]);
  });

  it('includes zero-filled collections series when revenue permission is granted', async () => {
    ticketsRepository.getAnalyticsRaw.mockResolvedValue({
      createdRows: [],
      statusHistoryEvents: [],
      collectionRows: [
        {
          _id: new Date('2026-12-14T18:15:00.000Z'), // 2026-12-15 NPT
          collected: 1250.5,
        },
      ],
      revenueAll: null,
      revenueOwn: { myCollectedAmount: 1250.5, myPaymentsCount: 2 },
    });

    const result = await service.getAnalytics(
      orgId,
      userId,
      { from: '2026-12-14', to: '2026-12-15', bucket: 'day' },
      { hasRevenueAll: false, hasRevenueOwn: true },
    );

    expect(ticketsRepository.getAnalyticsRaw).toHaveBeenCalledWith(
      orgId,
      expect.objectContaining({
        currentUserId: userId,
        includeRevenueAll: false,
        includeRevenueOwn: true,
      }),
    );
    expect(result.collections).toEqual([
      { bucketStart: '2026-12-14', collected: 0 },
      { bucketStart: '2026-12-15', collected: 1250.5 },
    ]);
    expect(result.revenue).toEqual({
      scope: 'own',
      myCollectedAmount: 1250.5,
      myPaymentsCount: 2,
    });
  });
});
