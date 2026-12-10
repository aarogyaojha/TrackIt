import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PaymentStatus, StatusCategory } from '@trackit/types';
import { BaseRepository } from '../../common/database/base.repository';
import { ACTIVE_TICKET_STATUSES } from './ticket.constants';
import { Ticket, TicketDocument } from './ticket.schema';

@Injectable()
export class TicketsRepository extends BaseRepository<TicketDocument> {
  constructor(
    @InjectModel(Ticket.name)
    ticketModel: Model<TicketDocument>,
  ) {
    super(ticketModel);
  }

  async countActiveByOrganization(
    organizationId: string | Types.ObjectId,
  ): Promise<number> {
    const orgObjectId =
      typeof organizationId === 'string'
        ? new Types.ObjectId(organizationId)
        : organizationId;

    return this.model
      .countDocuments({
        organizationId: orgObjectId,
        $or: [
          {
            statusCategory: {
              $in: [
                StatusCategory.INITIAL,
                StatusCategory.IN_PROGRESS,
                StatusCategory.READY,
              ],
            },
          },
          {
            $or: [
              { statusCategory: { $exists: false } },
              { statusCategory: null },
            ],
            status: { $in: ACTIVE_TICKET_STATUSES },
          },
        ],
      })
      .exec();
  }

  async countByWorkflow(
    organizationId: string | Types.ObjectId,
    workflowId: string | Types.ObjectId,
  ): Promise<number> {
    const orgObjectId =
      typeof organizationId === 'string'
        ? new Types.ObjectId(organizationId)
        : organizationId;
    const wfObjectId =
      typeof workflowId === 'string'
        ? new Types.ObjectId(workflowId)
        : workflowId;

    return this.model
      .countDocuments({
        organizationId: orgObjectId,
        workflowId: wfObjectId,
      })
      .exec();
  }

  async findByOrgAndCode(
    organizationId: string | Types.ObjectId,
    code: string,
  ): Promise<TicketDocument | null> {
    const orgObjectId =
      typeof organizationId === 'string'
        ? new Types.ObjectId(organizationId)
        : organizationId;

    return this.findOne({
      organizationId: orgObjectId,
      code: code.trim().toUpperCase(),
    });
  }

  async findByOrgAndPhone(
    organizationId: string | Types.ObjectId,
    phone: string,
  ): Promise<TicketDocument[]> {
    const orgObjectId =
      typeof organizationId === 'string'
        ? new Types.ObjectId(organizationId)
        : organizationId;

    return this.find(
      {
        organizationId: orgObjectId,
        customerPhone: phone.trim(),
      },
      undefined,
      { sort: { createdAt: -1 }, limit: 10 },
    );
  }

  async findLegacyTicketsByOrg(
    organizationId: string | Types.ObjectId,
  ): Promise<TicketDocument[]> {
    const orgObjectId =
      typeof organizationId === 'string'
        ? new Types.ObjectId(organizationId)
        : organizationId;

    return this.find({
      organizationId: orgObjectId,
      $or: [
        { workflowId: null },
        { workflowId: { $exists: false } },
        { statusCategory: null },
        { statusCategory: { $exists: false } },
      ],
    });
  }

  async backfillTicket(
    ticketId: string | Types.ObjectId,
    organizationId: string | Types.ObjectId,
    workflowId: Types.ObjectId,
    status: string,
    statusCategory: StatusCategory,
  ): Promise<TicketDocument | null> {
    const tId =
      typeof ticketId === 'string' ? new Types.ObjectId(ticketId) : ticketId;
    const orgId =
      typeof organizationId === 'string'
        ? new Types.ObjectId(organizationId)
        : organizationId;

    return this.model
      .findOneAndUpdate(
        { _id: tId, organizationId: orgId },
        { $set: { workflowId, status, statusCategory } },
        { new: true },
      )
      .exec();
  }

  async hasTicketsWithStatus(
    organizationId: string | Types.ObjectId,
    workflowId: string | Types.ObjectId,
    statusKey: string,
  ): Promise<boolean> {
    const orgObjectId =
      typeof organizationId === 'string'
        ? new Types.ObjectId(organizationId)
        : organizationId;
    const wfObjectId =
      typeof workflowId === 'string'
        ? new Types.ObjectId(workflowId)
        : workflowId;
    const normalizedKey = statusKey.trim().toUpperCase();

    const count = await this.model
      .countDocuments({
        organizationId: orgObjectId,
        workflowId: wfObjectId,
        $or: [
          { status: normalizedKey },
          { 'statusHistory.status': normalizedKey },
        ],
      })
      .exec();

    return count > 0;
  }

  async getDashboardStatsRaw(
    organizationId: string | Types.ObjectId,
    options?: {
      currentUserId?: string;
      includeRevenueAll?: boolean;
      includeRevenueOwn?: boolean;
    },
  ) {
    const orgObjectId =
      typeof organizationId === 'string'
        ? new Types.ObjectId(organizationId)
        : organizationId;
    const currentUserObjectId =
      options?.currentUserId && Types.ObjectId.isValid(options.currentUserId)
        ? new Types.ObjectId(options.currentUserId)
        : null;

    const [
      categoryCounts,
      workflowStageCounts,
      createdCounts,
      updateCounts,
      completedCounts,
      recentTickets,
      revenueAllStats,
      collectedByStaff,
      revenueOwnStats,
    ] = await Promise.all([
      this.model.aggregate<{ _id: string | null; count: number }>([
        { $match: { organizationId: orgObjectId } },
        { $group: { _id: '$statusCategory', count: { $sum: 1 } } },
      ]),
      this.model.aggregate<{
        _id: { workflowId: Types.ObjectId | null; status: string };
        count: number;
      }>([
        { $match: { organizationId: orgObjectId } },
        {
          $group: {
            _id: { workflowId: '$workflowId', status: '$status' },
            count: { $sum: 1 },
          },
        },
      ]),
      this.model.aggregate<{ _id: Types.ObjectId; count: number }>([
        {
          $match: {
            organizationId: orgObjectId,
            createdBy: { $exists: true, $ne: null },
          },
        },
        { $group: { _id: '$createdBy', count: { $sum: 1 } } },
      ]),
      this.model.aggregate<{ _id: Types.ObjectId; count: number }>([
        { $match: { organizationId: orgObjectId } },
        { $unwind: '$statusHistory' },
        {
          $match: {
            'statusHistory.changedBy': { $exists: true, $ne: null },
          },
        },
        { $group: { _id: '$statusHistory.changedBy', count: { $sum: 1 } } },
      ]),
      this.model.aggregate<{ _id: Types.ObjectId; count: number }>([
        {
          $match: {
            organizationId: orgObjectId,
            statusCategory: StatusCategory.COMPLETED,
          },
        },
        { $unwind: '$statusHistory' },
        {
          $group: {
            _id: '$_id',
            lastChangedBy: { $last: '$statusHistory.changedBy' },
          },
        },
        {
          $match: {
            lastChangedBy: { $exists: true, $ne: null },
          },
        },
        {
          $group: {
            _id: '$lastChangedBy',
            count: { $sum: 1 },
          },
        },
      ]),
      this.find(
        { organizationId: orgObjectId },
        undefined,
        { sort: { updatedAt: -1 }, limit: 5 },
      ),
      options?.includeRevenueAll
        ? this.model.aggregate<{
            _id: null;
            totalBilled: number;
            totalCollected: number;
            totalPending: number;
            paidTicketsCount: number;
            partialTicketsCount: number;
            unpaidTicketsCount: number;
          }>([
            { $match: { organizationId: orgObjectId } },
            {
              $group: {
                _id: null,
                totalBilled: {
                  $sum: {
                    $cond: [
                      { $ne: ['$price', null] },
                      { $ifNull: ['$price', 0] },
                      0,
                    ],
                  },
                },
                totalCollected: {
                  $sum: { $ifNull: ['$paidAmount', 0] },
                },
                totalPending: {
                  $sum: {
                    $cond: [
                      { $ne: ['$price', null] },
                      {
                        $max: [
                          0,
                          {
                            $subtract: [
                              { $ifNull: ['$price', 0] },
                              { $ifNull: ['$paidAmount', 0] },
                            ],
                          },
                        ],
                      },
                      0,
                    ],
                  },
                },
                paidTicketsCount: {
                  $sum: {
                    $cond: [
                      { $eq: ['$paymentStatus', PaymentStatus.PAID] },
                      1,
                      0,
                    ],
                  },
                },
                partialTicketsCount: {
                  $sum: {
                    $cond: [
                      { $eq: ['$paymentStatus', PaymentStatus.PARTIAL] },
                      1,
                      0,
                    ],
                  },
                },
                unpaidTicketsCount: {
                  $sum: {
                    $cond: [
                      {
                        $or: [
                          { $eq: ['$paymentStatus', PaymentStatus.UNPAID] },
                          { $eq: ['$paymentStatus', null] },
                        ],
                      },
                      1,
                      0,
                    ],
                  },
                },
              },
            },
          ])
        : Promise.resolve([]),
      options?.includeRevenueAll
        ? this.model.aggregate<{ _id: Types.ObjectId; amount: number }>([
            { $match: { organizationId: orgObjectId } },
            { $unwind: '$paymentHistory' },
            {
              $match: {
                'paymentHistory.recordedBy': { $exists: true, $ne: null },
              },
            },
            {
              $group: {
                _id: '$paymentHistory.recordedBy',
                amount: { $sum: '$paymentHistory.amountDelta' },
              },
            },
          ])
        : Promise.resolve([]),
      options?.includeRevenueOwn && currentUserObjectId
        ? this.model.aggregate<{
            _id: null;
            myCollectedAmount: number;
            myPaymentsCount: number;
          }>([
            { $match: { organizationId: orgObjectId } },
            { $unwind: '$paymentHistory' },
            {
              $match: {
                'paymentHistory.recordedBy': currentUserObjectId,
              },
            },
            {
              $group: {
                _id: null,
                myCollectedAmount: { $sum: '$paymentHistory.amountDelta' },
                myPaymentsCount: {
                  $sum: {
                    $cond: [{ $gt: ['$paymentHistory.amountDelta', 0] }, 1, 0],
                  },
                },
              },
            },
          ])
        : Promise.resolve([]),
    ]);

    return {
      categoryCounts,
      workflowStageCounts,
      createdCounts,
      updateCounts,
      completedCounts,
      recentTickets,
      revenueAll: revenueAllStats[0] ?? null,
      collectedByStaff,
      revenueOwn: revenueOwnStats[0] ?? null,
    };
  }
}
