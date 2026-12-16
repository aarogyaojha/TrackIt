import { getModelToken, MongooseModule } from '@nestjs/mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { Model, Types } from 'mongoose';
import { PaymentStatus, StatusCategory } from '@trackit/types';
import {
  startMongoMemoryServer,
  stopMongoMemoryServer,
} from '../../../test/mongo-memory-server.helper';
import { zonedMidnightToUtc } from './ticket-analytics.utils';
import { TicketsRepository } from './ticket.repository';
import { Ticket, TicketDocument, TicketSchema } from './ticket.schema';

describe('TicketsRepository.getAnalyticsRaw (MongoMemoryReplSet)', () => {
  let moduleRef: TestingModule;
  let repository: TicketsRepository;
  let ticketModel: Model<TicketDocument>;

  beforeAll(async () => {
    const mongoUri = await startMongoMemoryServer();

    moduleRef = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(mongoUri),
        MongooseModule.forFeature([{ name: Ticket.name, schema: TicketSchema }]),
      ],
      providers: [TicketsRepository],
    }).compile();

    repository = moduleRef.get(TicketsRepository);
    ticketModel = moduleRef.get<Model<TicketDocument>>(
      getModelToken(Ticket.name),
    );
    await ticketModel.ensureIndexes();
  }, 30_000);

  afterAll(async () => {
    await moduleRef.close();
    await stopMongoMemoryServer();
  }, 30_000);

  beforeEach(async () => {
    await ticketModel.deleteMany({});
  });

  it('buckets around Kathmandu midnight (UTC+5:45), isolates tenants, and scopes own collections', async () => {
    const orgA = new Types.ObjectId();
    const orgB = new Types.ObjectId();
    const staff1 = new Types.ObjectId();
    const staff2 = new Types.ObjectId();

    // 2026-12-14T18:14:59.000Z is 2026-12-14 23:59:59 Asia/Kathmandu
    // 2026-12-14T18:15:00.000Z is 2026-12-15 00:00:00 Asia/Kathmandu
    await ticketModel.create([
      {
        organizationId: orgA,
        code: 'TK-001',
        customerName: 'A1',
        customerPhone: '9800000001',
        itemDescription: 'Item 1',
        status: 'delivered',
        statusCategory: StatusCategory.COMPLETED,
        createdAt: new Date('2026-12-14T18:14:59.000Z'),
        updatedAt: new Date('2026-12-14T18:14:59.000Z'),
        statusHistory: [
          {
            status: 'delivered',
            changedAt: new Date('2026-12-14T18:15:00.000Z'),
          },
        ],
        price: 1000,
        paidAmount: 400,
        paymentStatus: PaymentStatus.PARTIAL,
        paymentHistory: [
          {
            amountDelta: 500,
            paidAmountAfter: 500,
            paymentStatus: PaymentStatus.PARTIAL,
            recordedAt: new Date('2026-12-14T18:15:00.000Z'),
            recordedBy: staff1,
          },
          {
            // Negative adjustment must be ignored
            amountDelta: -100,
            paidAmountAfter: 400,
            paymentStatus: PaymentStatus.PARTIAL,
            recordedAt: new Date('2026-12-14T19:00:00.000Z'),
            recordedBy: staff1,
          },
        ],
      },
      {
        organizationId: orgA,
        code: 'TK-002',
        customerName: 'A2',
        customerPhone: '9800000002',
        itemDescription: 'Item 2',
        status: 'received',
        statusCategory: StatusCategory.INITIAL,
        createdAt: new Date('2026-12-14T18:15:00.000Z'),
        updatedAt: new Date('2026-12-14T18:15:00.000Z'),
        statusHistory: [],
        price: 800,
        paidAmount: 800,
        paymentStatus: PaymentStatus.PAID,
        paymentHistory: [
          {
            amountDelta: 800,
            paidAmountAfter: 800,
            paymentStatus: PaymentStatus.PAID,
            recordedAt: new Date('2026-12-15T10:00:00.000Z'),
            recordedBy: staff2,
          },
        ],
      },
      {
        // Other org must never leak into orgA
        organizationId: orgB,
        code: 'TK-999',
        customerName: 'B1',
        customerPhone: '9800000999',
        itemDescription: 'Other org',
        status: 'received',
        statusCategory: StatusCategory.INITIAL,
        createdAt: new Date('2026-12-15T06:00:00.000Z'),
        updatedAt: new Date('2026-12-15T06:00:00.000Z'),
        paymentHistory: [
          {
            amountDelta: 9999,
            paidAmountAfter: 9999,
            paymentStatus: PaymentStatus.PAID,
            recordedAt: new Date('2026-12-15T06:00:00.000Z'),
            recordedBy: staff1,
          },
        ],
      },
    ]);

    const prevStartUtc = zonedMidnightToUtc('2026-12-12', 'Asia/Kathmandu');
    const startUtc = zonedMidnightToUtc('2026-12-14', 'Asia/Kathmandu');
    const endExclusiveUtc = zonedMidnightToUtc('2026-12-16', 'Asia/Kathmandu');

    const allRev = await repository.getAnalyticsRaw(orgA, {
      prevStartUtc,
      startUtc,
      endExclusiveUtc,
      bucket: 'day',
      timezone: 'Asia/Kathmandu',
      currentUserId: staff1.toString(),
      includeRevenueAll: true,
      includeRevenueOwn: true,
    });

    expect(allRev.createdRows).toHaveLength(2);
    expect(allRev.statusHistoryEvents).toHaveLength(1);
    expect(allRev.statusHistoryEvents[0].bucketDate.toISOString()).toBe(
      '2026-12-14T18:15:00.000Z',
    );
    expect(allRev.collectionRows).toHaveLength(1);
    expect(allRev.collectionRows[0].collected).toBe(1300);

    const ownRev = await repository.getAnalyticsRaw(orgA, {
      prevStartUtc,
      startUtc,
      endExclusiveUtc,
      bucket: 'day',
      timezone: 'Asia/Kathmandu',
      currentUserId: staff1.toString(),
      includeRevenueAll: false,
      includeRevenueOwn: true,
    });

    expect(ownRev.collectionRows).toHaveLength(1);
    expect(ownRev.collectionRows[0].collected).toBe(500);
  });
});
