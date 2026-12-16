import * as crypto from 'crypto';
import { forwardRef, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { QueryFilter, Types } from 'mongoose';
import {
  OrgStatus,
  PaymentStatus,
  RevenueDashboardSummary,
  StaffPerformanceStat,
  StatusCategory,
  TicketAnalyticsResponse,
  TicketDashboardStatsResponse,
  TicketStatus,
  WorkflowStageStat,
  WorkflowStatsSummary,
} from '@trackit/types';
import { AppException } from '../../common/exceptions/app.exception';
import { ErrorCode, ErrorMessages } from '../../constants';
import { OrganizationsService } from '../organizations/organization.service';
import { SubscriptionsService } from '../subscriptions/subscription.service';
import { WorkflowsService } from '../workflows/workflow.service';
import { WorkflowDocument } from '../workflows/workflow.schema';
import { UsersService } from '../users/user.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { ListTicketsQueryDto } from './dto/list-tickets-query.dto';
import { PublicCreateTicketDto } from './dto/public-create-ticket.dto';
import { UpdateTicketPaymentDto } from './dto/update-ticket-payment.dto';
import {
  PAYMENT_VALIDATION_MESSAGES,
  TICKET_STATUS_TRANSITIONS,
} from './ticket.constants';
import { GetTicketAnalyticsQueryDto } from './dto/get-ticket-analytics-query.dto';
import {
  computeCompletionRateMetric,
  computeKpiMetric,
  formatDateInTimezone,
  resolveAnalyticsRange,
} from './ticket-analytics.utils';
import { TicketsRepository } from './ticket.repository';
import { TicketDocument } from './ticket.schema';
import { PublicIntakeInfoResponse } from './ticket.response';

@Injectable()
export class TicketsService {
  constructor(
    private readonly ticketsRepository: TicketsRepository,
    private readonly organizationsService: OrganizationsService,
    private readonly subscriptionsService: SubscriptionsService,
    @Inject(forwardRef(() => WorkflowsService))
    private readonly workflowsService: WorkflowsService,
  @Inject(forwardRef(() => UsersService))
  private readonly usersService: UsersService,
  ) { }

  private roundCurrency(value: number): number {
    return Math.round(value * 100) / 100;
  }

  private resolvePaymentState(params: {
    currentPrice?: number | null;
    currentPaidAmount: number;
    nextPrice?: number;
    nextPaymentStatus?: PaymentStatus;
    nextPaidAmount?: number;
  }): {
    price: number | null;
    paidAmount: number;
    paymentStatus: PaymentStatus;
  } {
    const effectivePrice =
      params.nextPrice !== undefined
        ? this.roundCurrency(params.nextPrice)
        : (params.currentPrice ?? null);

    if (params.nextPaidAmount !== undefined) {
      if (effectivePrice === null) {
        throw new AppException(
          HttpStatus.BAD_REQUEST,
          ErrorCode.VALIDATION_ERROR,
          PAYMENT_VALIDATION_MESSAGES.PRICE_REQUIRED_FOR_PAYMENT,
        );
      }

      const resolvedPaid = this.roundCurrency(params.nextPaidAmount);
      if (resolvedPaid > effectivePrice) {
        throw new AppException(
          HttpStatus.BAD_REQUEST,
          ErrorCode.VALIDATION_ERROR,
          PAYMENT_VALIDATION_MESSAGES.PAID_EXCEEDS_PRICE,
        );
      }

      if (params.nextPaymentStatus === PaymentStatus.UNPAID && resolvedPaid > 0) {
        throw new AppException(
          HttpStatus.BAD_REQUEST,
          ErrorCode.VALIDATION_ERROR,
          PAYMENT_VALIDATION_MESSAGES.PAID_MUST_BE_ZERO_UNPAID,
        );
      }

      if (
        params.nextPaymentStatus === PaymentStatus.PAID &&
        resolvedPaid !== effectivePrice
      ) {
        throw new AppException(
          HttpStatus.BAD_REQUEST,
          ErrorCode.VALIDATION_ERROR,
          PAYMENT_VALIDATION_MESSAGES.PAID_MUST_EQUAL_PRICE_PAID,
        );
      }

      if (
        params.nextPaymentStatus === PaymentStatus.PARTIAL &&
        (resolvedPaid <= 0 || resolvedPaid >= effectivePrice)
      ) {
        throw new AppException(
          HttpStatus.BAD_REQUEST,
          ErrorCode.VALIDATION_ERROR,
          PAYMENT_VALIDATION_MESSAGES.PARTIAL_AMOUNT_RANGE,
        );
      }

      let resolvedStatus: PaymentStatus;
      if (resolvedPaid === 0) {
        resolvedStatus =
          params.nextPaymentStatus === PaymentStatus.PAID && effectivePrice === 0
            ? PaymentStatus.PAID
            : PaymentStatus.UNPAID;
      } else if (resolvedPaid < effectivePrice) {
        resolvedStatus = PaymentStatus.PARTIAL;
      } else {
        resolvedStatus = PaymentStatus.PAID;
      }

      return {
        price: effectivePrice,
        paidAmount: resolvedPaid,
        paymentStatus: resolvedStatus,
      };
    }

    if (params.nextPaymentStatus !== undefined) {
      if (params.nextPaymentStatus === PaymentStatus.UNPAID) {
        return {
          price: effectivePrice,
          paidAmount: 0,
          paymentStatus: PaymentStatus.UNPAID,
        };
      }

      if (params.nextPaymentStatus === PaymentStatus.PARTIAL) {
        if (effectivePrice === null || effectivePrice <= 0) {
          throw new AppException(
            HttpStatus.BAD_REQUEST,
            ErrorCode.VALIDATION_ERROR,
            PAYMENT_VALIDATION_MESSAGES.PRICE_REQUIRED_POSITIVE_FOR_PARTIAL,
          );
        }
        return {
          price: effectivePrice,
          paidAmount: this.roundCurrency(effectivePrice / 2),
          paymentStatus: PaymentStatus.PARTIAL,
        };
      }

      if (effectivePrice === null) {
        throw new AppException(
          HttpStatus.BAD_REQUEST,
          ErrorCode.VALIDATION_ERROR,
          PAYMENT_VALIDATION_MESSAGES.PRICE_REQUIRED_FOR_PAYMENT,
        );
      }

      return {
        price: effectivePrice,
        paidAmount: effectivePrice,
        paymentStatus: PaymentStatus.PAID,
      };
    }

    // Only price was updated without changing paidAmount or paymentStatus
    const existingPaid = this.roundCurrency(params.currentPaidAmount);
    if (effectivePrice !== null && existingPaid > effectivePrice) {
      throw new AppException(
        HttpStatus.BAD_REQUEST,
        ErrorCode.VALIDATION_ERROR,
        PAYMENT_VALIDATION_MESSAGES.PRICE_BELOW_PAID,
      );
    }

    let derivedStatus: PaymentStatus = PaymentStatus.UNPAID;
    if (existingPaid > 0) {
      derivedStatus =
        effectivePrice !== null && existingPaid >= effectivePrice
          ? PaymentStatus.PAID
          : PaymentStatus.PARTIAL;
    }

    return {
      price: effectivePrice,
      paidAmount: existingPaid,
      paymentStatus: derivedStatus,
    };
  }

  async create(
    organizationId: string | Types.ObjectId,
    userId: string | Types.ObjectId,
    dto: CreateTicketDto,
  ): Promise<TicketDocument> {
    const orgObjectId =
      typeof organizationId === 'string'
        ? new Types.ObjectId(organizationId)
        : organizationId;
    const userObjectId =
      typeof userId === 'string' ? new Types.ObjectId(userId) : userId;

    const subscription =
      await this.subscriptionsService.getByOrganizationId(orgObjectId);

    await this.subscriptionsService.assertPlanLimit(
      orgObjectId,
      'maxTicketsPerMonth',
      subscription.ticketsThisMonth,
    );

    const activeCount =
      await this.ticketsRepository.countActiveByOrganization(orgObjectId);

    await this.subscriptionsService.assertPlanLimit(
      orgObjectId,
      'maxActiveTickets',
      activeCount,
    );

    const code = dto.code.trim().toUpperCase();

    let workflow: WorkflowDocument | null = null;
    if (dto.workflowId) {
      workflow = await this.workflowsService.getByIdScoped(
        orgObjectId,
        dto.workflowId,
      );
    } else {
      workflow = await this.workflowsService.getDefaultWorkflow(orgObjectId);
    }

    const initialStatus =
      workflow?.statuses?.find((s) => s.category === StatusCategory.INITIAL) ||
      workflow?.statuses?.[0];

    const statusCode = initialStatus ? initialStatus.key : TicketStatus.RECEIVED;
    const statusCat = initialStatus?.category || StatusCategory.INITIAL;

    const hasInitialPaymentInput =
      dto.price !== undefined ||
      dto.paymentStatus !== undefined ||
      dto.paidAmount !== undefined;

    const initialPayment = hasInitialPaymentInput
      ? this.resolvePaymentState({
          currentPrice: null,
          currentPaidAmount: 0,
          nextPrice: dto.price,
          nextPaymentStatus: dto.paymentStatus,
          nextPaidAmount: dto.paidAmount,
        })
      : {
          price: null,
          paidAmount: 0,
          paymentStatus: PaymentStatus.UNPAID,
        };

    const now = new Date();
    const initialPaymentHistory =
      initialPayment.paidAmount > 0
        ? [
            {
              amountDelta: initialPayment.paidAmount,
              paidAmountAfter: initialPayment.paidAmount,
              priceAtTime: initialPayment.price ?? undefined,
              paymentStatus: initialPayment.paymentStatus,
              recordedAt: now,
              recordedBy: userObjectId,
            },
          ]
        : [];

    let ticket: TicketDocument;
    try {
      ticket = await this.ticketsRepository.create({
        organizationId: orgObjectId,
        workflowId: workflow?._id,
        code,
        customerName: dto.customerName.trim(),
        customerPhone: dto.customerPhone.trim(),
        itemDescription: dto.itemDescription.trim(),
        status: statusCode,
        statusCategory: statusCat,
        statusHistory: [
          {
            status: statusCode,
            changedAt: now,
            changedBy: userObjectId,
          },
        ],
        createdBy: userObjectId,
        price: initialPayment.price,
        paidAmount: initialPayment.paidAmount,
        paymentStatus: initialPayment.paymentStatus,
        ...(hasInitialPaymentInput
          ? {
              paymentUpdatedAt: now,
              paymentUpdatedBy: userObjectId,
            }
          : {}),
        paymentHistory: initialPaymentHistory,
      });
    } catch (err: unknown) {
      const mongoError = err as {
        code?: number;
        name?: string;
        message?: string;
        keyPattern?: Record<string, unknown>;
        keyValue?: Record<string, unknown>;
      };

      const isDuplicate =
        mongoError.code === 11000 ||
        mongoError.name === 'MongoServerError' ||
        (typeof mongoError.message === 'string' &&
          mongoError.message.includes('E11000'));

      if (isDuplicate) {
        throw new AppException(
          HttpStatus.CONFLICT,
          ErrorCode.TICKET_CODE_TAKEN,
          ErrorMessages[ErrorCode.TICKET_CODE_TAKEN],
        );
      }

      throw err;
    }

    // Deliberate accepted eventual-consistency tradeoff: creating a ticket and
    // incrementing the monthly counter are not wrapped in a multi-document Mongoose transaction.
    await this.subscriptionsService.incrementTicketsThisMonth(orgObjectId);

    return ticket;
  }

  async listByOrg(
    organizationId: string | Types.ObjectId,
    query: ListTicketsQueryDto,
  ): Promise<{ items: TicketDocument[]; total: number }> {
    const orgObjectId =
      typeof organizationId === 'string'
        ? new Types.ObjectId(organizationId)
        : organizationId;

    const filter: QueryFilter<TicketDocument> = {
      organizationId: orgObjectId,
    };

    const andConditions: QueryFilter<TicketDocument>[] = [];

    if (query.status) {
      filter.status = query.status;
    } else if (query.statusCategory) {
      const legacyByCategory: Record<StatusCategory, TicketStatus> = {
        [StatusCategory.INITIAL]: TicketStatus.RECEIVED,
        [StatusCategory.IN_PROGRESS]: TicketStatus.IN_PROGRESS,
        [StatusCategory.READY]: TicketStatus.READY,
        [StatusCategory.COMPLETED]: TicketStatus.DELIVERED,
        [StatusCategory.CANCELLED]: TicketStatus.CANCELLED,
      };
      andConditions.push({
        $or: [
          { statusCategory: query.statusCategory },
          {
            statusCategory: { $exists: false },
            status: legacyByCategory[query.statusCategory],
          },
          {
            statusCategory: null,
            status: legacyByCategory[query.statusCategory],
          },
        ],
      });
    } else if (query.lifecycle) {
      if (query.lifecycle === 'active') {
        andConditions.push({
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
              statusCategory: { $exists: false },
              status: {
                $in: [
                  TicketStatus.RECEIVED,
                  TicketStatus.IN_PROGRESS,
                  TicketStatus.READY,
                ],
              },
            },
            {
              statusCategory: null,
              status: {
                $in: [
                  TicketStatus.RECEIVED,
                  TicketStatus.IN_PROGRESS,
                  TicketStatus.READY,
                ],
              },
            },
          ],
        });
      } else if (query.lifecycle === 'completed') {
        andConditions.push({
          $or: [
            { statusCategory: StatusCategory.COMPLETED },
            {
              statusCategory: { $exists: false },
              status: TicketStatus.DELIVERED,
            },
            { statusCategory: null, status: TicketStatus.DELIVERED },
          ],
        });
      } else if (query.lifecycle === 'cancelled') {
        andConditions.push({
          $or: [
            { statusCategory: StatusCategory.CANCELLED },
            {
              statusCategory: { $exists: false },
              status: TicketStatus.CANCELLED,
            },
            { statusCategory: null, status: TicketStatus.CANCELLED },
          ],
        });
      }
    }

    if (query.workflowId) {
      filter.workflowId = new Types.ObjectId(query.workflowId);
    }

    if (query.search?.trim()) {
      const escapedSearch = query.search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const searchRegex = new RegExp(escapedSearch, 'i');
      andConditions.push({
        $or: [{ code: searchRegex }, { customerName: searchRegex }],
      });
    }

    if (andConditions.length === 1) {
      Object.assign(filter, andConditions[0]);
    } else if (andConditions.length > 1) {
      filter.$and = andConditions;
    }

    return this.ticketsRepository.findPaginated(
      filter,
      { page: query.page, limit: query.limit },
      { createdAt: -1 },
    );
  }

  async getByIdScoped(
    organizationId: string | Types.ObjectId,
    ticketId: string,
  ): Promise<TicketDocument> {
    const orgObjectId =
      typeof organizationId === 'string'
        ? new Types.ObjectId(organizationId)
        : organizationId;

    const ticket = await this.ticketsRepository.findById(ticketId);

    if (!ticket || !ticket.organizationId.equals(orgObjectId)) {
      throw new AppException(
        HttpStatus.NOT_FOUND,
        ErrorCode.NOT_FOUND,
        ErrorMessages[ErrorCode.NOT_FOUND],
      );
    }

    return ticket;
  }

  async updateStatus(
    organizationId: string | Types.ObjectId,
    ticketId: string,
    userId: string | Types.ObjectId,
    newStatus: string,
  ): Promise<TicketDocument> {
    const ticket = await this.getByIdScoped(organizationId, ticketId);
    const orgObjectId = ticket.organizationId;
    const userObjectId =
      typeof userId === 'string' ? new Types.ObjectId(userId) : userId;

    let workflow: WorkflowDocument | null = null;
    if (ticket.workflowId) {
      try {
        workflow = await this.workflowsService.getByIdScoped(
          orgObjectId,
          ticket.workflowId.toString(),
        );
      } catch {
        workflow = await this.workflowsService.getDefaultWorkflow(orgObjectId);
      }
    } else {
      workflow = await this.workflowsService.getDefaultWorkflow(orgObjectId);
    }

    const targetStatus = workflow?.statuses?.find(
      (s) => s.key.toLowerCase() === newStatus.toLowerCase().trim(),
    );

    let isAllowed = false;
    const currentStatusItem = workflow?.statuses?.find(
      (s) => s.key.toLowerCase() === ticket.status.toLowerCase(),
    );

    if (currentStatusItem) {
      if (
        currentStatusItem.category === StatusCategory.COMPLETED ||
        currentStatusItem.category === StatusCategory.CANCELLED
      ) {
        throw new AppException(
          HttpStatus.CONFLICT,
          ErrorCode.INVALID_STATUS_TRANSITION,
          ErrorMessages[ErrorCode.INVALID_STATUS_TRANSITION],
        );
      }

      if (targetStatus) {
        if (targetStatus.category === StatusCategory.CANCELLED) {
          isAllowed = true;
        } else {
          const sorted = [...(workflow?.statuses || [])].sort(
            (a, b) => a.order - b.order,
          );
          const curIdx = sorted.findIndex(
            (s) => s.key.toLowerCase() === currentStatusItem.key.toLowerCase(),
          );
          const targetIdx = sorted.findIndex(
            (s) => s.key.toLowerCase() === targetStatus.key.toLowerCase(),
          );

          if (targetIdx === curIdx + 1) {
            isAllowed = true;
          }
        }
      }
    } else {
      const legacyAllowed =
        TICKET_STATUS_TRANSITIONS[ticket.status as TicketStatus] || [];
      if (legacyAllowed.includes(newStatus as TicketStatus)) {
        isAllowed = true;
      }
    }

    if (!isAllowed) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.INVALID_STATUS_TRANSITION,
        ErrorMessages[ErrorCode.INVALID_STATUS_TRANSITION],
      );
    }

    const finalStatusCode =
      targetStatus && targetStatus.key.toUpperCase() === newStatus.toUpperCase()
        ? newStatus
        : targetStatus?.key || newStatus;
    const finalCategory = targetStatus?.category;

    const isMovingToCompleted =
      finalCategory === StatusCategory.COMPLETED ||
      (!finalCategory &&
        finalStatusCode.toUpperCase() === TicketStatus.DELIVERED);

    if (
      isMovingToCompleted &&
      (ticket.price === undefined || ticket.price === null)
    ) {
      throw new AppException(
        HttpStatus.CONFLICT,
        ErrorCode.PRICE_REQUIRED_FOR_DELIVERY,
        ErrorMessages[ErrorCode.PRICE_REQUIRED_FOR_DELIVERY],
      );
    }

    const updateFields: Record<string, unknown> = {
      status: finalStatusCode,
    };
    if (finalCategory && (ticket.workflowId || ticket.statusCategory)) {
      updateFields.statusCategory = finalCategory;
    }

    const updated = await this.ticketsRepository.updateById(
      ticket._id.toString(),
      {
        $set: updateFields,
        $push: {
          statusHistory: {
            status: finalStatusCode,
            changedAt: new Date(),
            changedBy: userObjectId,
          },
        },
      },
    );

    return updated!;
  }

  async updatePayment(
    organizationId: string | Types.ObjectId,
    ticketId: string,
    userId: string | Types.ObjectId,
    dto: UpdateTicketPaymentDto,
  ): Promise<TicketDocument> {
    if (
      dto.price === undefined &&
      dto.paymentStatus === undefined &&
      dto.paidAmount === undefined
    ) {
      throw new AppException(
        HttpStatus.BAD_REQUEST,
        ErrorCode.VALIDATION_ERROR,
        PAYMENT_VALIDATION_MESSAGES.AT_LEAST_ONE_FIELD,
      );
    }

    const ticket = await this.getByIdScoped(organizationId, ticketId);
    const userObjectId =
      typeof userId === 'string' ? new Types.ObjectId(userId) : userId;

    const previousPaid = this.roundCurrency(ticket.paidAmount ?? 0);
    const resolved = this.resolvePaymentState({
      currentPrice: ticket.price ?? null,
      currentPaidAmount: previousPaid,
      nextPrice: dto.price,
      nextPaymentStatus: dto.paymentStatus,
      nextPaidAmount: dto.paidAmount,
    });

    const now = new Date();
    const amountDelta = this.roundCurrency(resolved.paidAmount - previousPaid);

    const updateQuery: Record<string, unknown> = {
      $set: {
        price: resolved.price,
        paidAmount: resolved.paidAmount,
        paymentStatus: resolved.paymentStatus,
        paymentUpdatedAt: now,
        paymentUpdatedBy: userObjectId,
      },
    };

    if (amountDelta !== 0) {
      updateQuery.$push = {
        paymentHistory: {
          amountDelta,
          paidAmountAfter: resolved.paidAmount,
          priceAtTime: resolved.price ?? undefined,
          paymentStatus: resolved.paymentStatus,
          recordedAt: now,
          recordedBy: userObjectId,
        },
      };
    }

    const updated = await this.ticketsRepository.updateById(
      ticket._id.toString(),
      updateQuery,
    );

    return updated!;
  }

  async getPublicByOrgSlugAndCode(
    orgSlug: string,
    code: string,
  ): Promise<{
    ticket: TicketDocument;
    orgName: string;
    workflow?: WorkflowDocument;
    brandColor: string | null;
    accentColor: string | null;
  }> {
    const org = await this.organizationsService.getBySlug(
      orgSlug.toLowerCase().trim(),
    );

    if (!org || org.status !== OrgStatus.ACTIVE) {
      throw new AppException(
        HttpStatus.NOT_FOUND,
        ErrorCode.NOT_FOUND,
        ErrorMessages[ErrorCode.NOT_FOUND],
      );
    }

    const ticket = await this.ticketsRepository.findByOrgAndCode(
      org._id,
      code.trim().toUpperCase(),
    );

    if (!ticket) {
      throw new AppException(
        HttpStatus.NOT_FOUND,
        ErrorCode.NOT_FOUND,
        ErrorMessages[ErrorCode.NOT_FOUND],
      );
    }

    let workflow: WorkflowDocument | null = null;
    try {
      workflow = ticket.workflowId
        ? await this.workflowsService.getByIdScoped(
          org._id,
          ticket.workflowId.toString(),
        )
        : await this.workflowsService.getDefaultWorkflow(org._id);
    } catch {
      workflow = null;
    }

    return {
      ticket,
      orgName: org.name,
      workflow: workflow || undefined,
      brandColor: org.brandColor ?? null,
      accentColor: org.accentColor ?? null,
    };
  }

  async getPublicOrgInfo(orgSlug: string): Promise<{
    organizationName: string;
    orgSlug: string;
    brandColor: string | null;
    accentColor: string | null;
  }> {
    const org = await this.organizationsService.getBySlug(
      orgSlug.toLowerCase().trim(),
    );

    if (!org || org.status !== OrgStatus.ACTIVE) {
      throw new AppException(
        HttpStatus.NOT_FOUND,
        ErrorCode.NOT_FOUND,
        ErrorMessages[ErrorCode.NOT_FOUND],
      );
    }

    return {
      organizationName: org.name,
      orgSlug: org.slug,
      brandColor: org.brandColor ?? null,
      accentColor: org.accentColor ?? null,
    };
  }

  async lookupPublic(
    orgSlug: string,
    rawQuery: string,
  ): Promise<{
    tickets: Array<{
      ticket: TicketDocument;
      orgName: string;
      workflow?: WorkflowDocument;
      brandColor: string | null;
      accentColor: string | null;
    }>;
  }> {
    const query = (rawQuery || '').trim();
    if (!query) {
      throw new AppException(
        HttpStatus.NOT_FOUND,
        ErrorCode.NOT_FOUND,
        ErrorMessages[ErrorCode.NOT_FOUND],
      );
    }

    const org = await this.organizationsService.getBySlug(
      orgSlug.toLowerCase().trim(),
    );

    if (!org || org.status !== OrgStatus.ACTIVE) {
      throw new AppException(
        HttpStatus.NOT_FOUND,
        ErrorCode.NOT_FOUND,
        ErrorMessages[ErrorCode.NOT_FOUND],
      );
    }

    // 1. Try by exact code or prefixed TK-code
    let directTicket = await this.ticketsRepository.findByOrgAndCode(
      org._id,
      query.toUpperCase(),
    );

    if (!directTicket && !query.toUpperCase().startsWith('TK-')) {
      directTicket = await this.ticketsRepository.findByOrgAndCode(
        org._id,
        `TK-${query.toUpperCase()}`,
      );
    }

    let foundTickets: TicketDocument[] = [];
    if (directTicket) {
      foundTickets = [directTicket];
    } else {
      // 2. Try by customer phone
      foundTickets = await this.ticketsRepository.findByOrgAndPhone(
        org._id,
        query,
      );
    }

    if (!foundTickets || foundTickets.length === 0) {
      throw new AppException(
        HttpStatus.NOT_FOUND,
        ErrorCode.NOT_FOUND,
        ErrorMessages[ErrorCode.NOT_FOUND],
      );
    }

    const results = await Promise.all(
      foundTickets.map(async (t) => {
        let workflow: WorkflowDocument | null = null;
        try {
          workflow = t.workflowId
            ? await this.workflowsService.getByIdScoped(
                org._id,
                t.workflowId.toString(),
              )
            : await this.workflowsService.getDefaultWorkflow(org._id);
        } catch {
          workflow = null;
        }
        return {
          ticket: t,
          orgName: org.name,
          workflow: workflow || undefined,
          brandColor: org.brandColor ?? null,
          accentColor: org.accentColor ?? null,
        };
      }),
    );

    return { tickets: results };
  }

  async getPublicIntakeInfo(orgSlug: string): Promise<PublicIntakeInfoResponse> {
    const org = await this.organizationsService.getBySlug(
      orgSlug.toLowerCase().trim(),
    );

    if (!org || org.status !== OrgStatus.ACTIVE) {
      throw new AppException(
        HttpStatus.NOT_FOUND,
        ErrorCode.NOT_FOUND,
        ErrorMessages[ErrorCode.NOT_FOUND],
      );
    }

    const allWorkflows = await this.workflowsService.listByOrg(org._id, true);
    const activeWorkflows = (allWorkflows || [])
      .filter((wf: WorkflowDocument) => wf.isActive)
      .map((wf: WorkflowDocument) => ({
        id: wf._id.toString(),
        name: wf.name,
        description: wf.description,
        isDefault: wf.isDefault,
      }));

    return {
      organizationName: org.name,
      orgSlug: org.slug,
      brandColor: org.brandColor ?? null,
      accentColor: org.accentColor ?? null,
      workflows: activeWorkflows,
    };
  }

  async createPublicTicket(
    orgSlug: string,
    dto: PublicCreateTicketDto,
  ): Promise<{
    ticket: TicketDocument;
    orgName: string;
    workflow?: WorkflowDocument;
    brandColor: string | null;
    accentColor: string | null;
  }> {
    const org = await this.organizationsService.getBySlug(
      orgSlug.toLowerCase().trim(),
    );

    if (!org || org.status !== OrgStatus.ACTIVE) {
      throw new AppException(
        HttpStatus.NOT_FOUND,
        ErrorCode.NOT_FOUND,
        ErrorMessages[ErrorCode.NOT_FOUND],
      );
    }

    const orgObjectId = org._id;

    const subscription =
      await this.subscriptionsService.getByOrganizationId(orgObjectId);

    await this.subscriptionsService.assertPlanLimit(
      orgObjectId,
      'maxTicketsPerMonth',
      subscription.ticketsThisMonth,
    );

    const activeCount =
      await this.ticketsRepository.countActiveByOrganization(orgObjectId);

    await this.subscriptionsService.assertPlanLimit(
      orgObjectId,
      'maxActiveTickets',
      activeCount,
    );

    let workflow: WorkflowDocument | null = null;
    if (dto.workflowId) {
      try {
        workflow = await this.workflowsService.getByIdScoped(
          orgObjectId,
          dto.workflowId,
        );
        if (!workflow.isActive) {
          workflow = await this.workflowsService.getDefaultWorkflow(orgObjectId);
        }
      } catch {
        workflow = await this.workflowsService.getDefaultWorkflow(orgObjectId);
      }
    } else {
      workflow = await this.workflowsService.getDefaultWorkflow(orgObjectId);
    }

    const initialStatus =
      workflow?.statuses?.find((s) => s.category === StatusCategory.INITIAL) ||
      workflow?.statuses?.[0];

    const statusCode = initialStatus ? initialStatus.key : TicketStatus.RECEIVED;
    const statusCat = initialStatus?.category || StatusCategory.INITIAL;

    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let ticket: TicketDocument | null = null;

    for (let attempt = 0; attempt < 5; attempt++) {
      let rand = '';
      for (let i = 0; i < 6; i++) {
        rand += chars.charAt(crypto.randomInt(0, chars.length));
      }
      const candidateCode = `TK-${rand}`;

      const existing = await this.ticketsRepository.findByOrgAndCode(
        orgObjectId,
        candidateCode,
      );
      if (existing) {
        continue;
      }

      try {
        ticket = await this.ticketsRepository.create({
          organizationId: orgObjectId,
          workflowId: workflow?._id,
          code: candidateCode,
          customerName: dto.customerName.trim(),
          customerPhone: dto.customerPhone.trim(),
          itemDescription: dto.itemDescription.trim(),
          status: statusCode,
          statusCategory: statusCat,
          statusHistory: [
            {
              status: statusCode,
              changedAt: new Date(),
            },
          ],
        });
        break;
      } catch (err: unknown) {
        const mongoError = err as { code?: number };
        if (mongoError.code === 11000) {
          continue;
        }
        throw err;
      }
    }

    if (!ticket) {
      const fallbackCode = `TK-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
      ticket = await this.ticketsRepository.create({
        organizationId: orgObjectId,
        workflowId: workflow?._id,
        code: fallbackCode,
        customerName: dto.customerName.trim(),
        customerPhone: dto.customerPhone.trim(),
        itemDescription: dto.itemDescription.trim(),
        status: statusCode,
        statusCategory: statusCat,
        statusHistory: [
          {
            status: statusCode,
            changedAt: new Date(),
          },
        ],
      });
    }

    await this.subscriptionsService.incrementTicketsThisMonth(orgObjectId);

    return {
      ticket,
      orgName: org.name,
      workflow: workflow || undefined,
      brandColor: org.brandColor ?? null,
      accentColor: org.accentColor ?? null,
    };
  }

  async getDashboardStats(
    orgId: string,
    currentUserId: string,
    hasUsersReadPermission: boolean,
    revenueAccess?: {
      hasRevenueAll?: boolean;
      hasRevenueOwn?: boolean;
    },
  ): Promise<TicketDashboardStatsResponse> {
    const hasRevenueAll = revenueAccess?.hasRevenueAll ?? false;
    const hasRevenueOwn = revenueAccess?.hasRevenueOwn ?? false;

    const raw = await this.ticketsRepository.getDashboardStatsRaw(orgId, {
      currentUserId,
      includeRevenueAll: hasRevenueAll,
      includeRevenueOwn: hasRevenueOwn && !hasRevenueAll,
    });

    // 1. Overview KPI counts
    let totalTickets = 0;
    let activeTickets = 0;
    let completedTickets = 0;
    let cancelledTickets = 0;

    for (const item of raw.categoryCounts) {
      totalTickets += item.count;
      const cat = item._id as StatusCategory;
      if (
        cat === StatusCategory.INITIAL ||
        cat === StatusCategory.IN_PROGRESS ||
        cat === StatusCategory.READY
      ) {
        activeTickets += item.count;
      } else if (cat === StatusCategory.COMPLETED) {
        completedTickets += item.count;
      } else if (cat === StatusCategory.CANCELLED) {
        cancelledTickets += item.count;
      }
    }

    const completionRate =
      totalTickets > 0
        ? Math.round((completedTickets / totalTickets) * 100)
        : 0;

    // 2. Workflows stages breakdown
    const workflows = await this.workflowsService.listByOrg(orgId);
    const defaultWorkflow = workflows.find((w) => w.isDefault) || workflows[0];
    const defaultWfIdStr = defaultWorkflow
      ? defaultWorkflow._id.toString()
      : '';

    const stageCountMap = new Map<string, number>();
    for (const item of raw.workflowStageCounts) {
      if (item._id.status) {
        const wfId = item._id.workflowId
          ? item._id.workflowId.toString()
          : defaultWfIdStr;
        if (wfId) {
          const key = `${wfId}:${item._id.status.toLowerCase().trim()}`;
          const current = stageCountMap.get(key) || 0;
          stageCountMap.set(key, current + item.count);
        }
      }
    }

    const workflowStats: WorkflowStatsSummary[] = workflows.map((wf) => {
      const wfIdStr = wf._id.toString();
      let wfTotal = 0;
      const stages: WorkflowStageStat[] = (wf.statuses || []).map((s) => {
        const count =
          stageCountMap.get(`${wfIdStr}:${s.key.toLowerCase().trim()}`) || 0;
        wfTotal += count;
        return {
          key: s.key,
          name: s.name,
          category: s.category,
          color: s.color || 'default',
          count,
        };
      });

      return {
        workflowId: wfIdStr,
        workflowName: wf.name,
        isDefault: Boolean(wf.isDefault),
        totalTickets: wfTotal,
        stages,
      };
    });

    // 3. Staff performance
    let staffPerformance: StaffPerformanceStat[] = [];
    if (hasUsersReadPermission) {
      const staffMembers =
        await this.usersService.listStaffByOrganization(orgId);

      const createdMap = new Map<string, number>();
      for (const item of raw.createdCounts) {
        if (item._id) createdMap.set(item._id.toString(), item.count);
      }

      const updateMap = new Map<string, number>();
      for (const item of raw.updateCounts) {
        if (item._id) updateMap.set(item._id.toString(), item.count);
      }

      const completedMap = new Map<string, number>();
      for (const item of raw.completedCounts) {
        if (item._id) completedMap.set(item._id.toString(), item.count);
      }

      const collectedMap = new Map<string, number>();
      if (hasRevenueAll && raw.collectedByStaff) {
        for (const item of raw.collectedByStaff) {
          if (item._id) {
            collectedMap.set(
              item._id.toString(),
              this.roundCurrency(item.amount),
            );
          }
        }
      }

      staffPerformance = staffMembers.map((member) => {
        const memberIdStr = member._id.toString();
        return {
          userId: memberIdStr,
          name: member.name,
          email: member.email,
          role: member.role,
          ticketsCreated: createdMap.get(memberIdStr) || 0,
          ticketsCompleted: completedMap.get(memberIdStr) || 0,
          totalStatusUpdates: updateMap.get(memberIdStr) || 0,
          ...(hasRevenueAll
            ? { amountCollected: collectedMap.get(memberIdStr) || 0 }
            : {}),
        };
      });

      staffPerformance.sort(
        (a, b) =>
          b.ticketsCompleted +
          b.ticketsCreated -
          (a.ticketsCompleted + a.ticketsCreated),
      );
    }

    // 4. Recent activity
    const recentActivity = raw.recentTickets.map((t) => ({
      id: t._id.toString(),
      code: t.code,
      customerName: t.customerName,
      itemDescription: t.itemDescription,
      status: t.status,
      statusCategory: t.statusCategory || StatusCategory.INITIAL,
      updatedAt: (t.updatedAt || t.createdAt || new Date()).toISOString(),
    }));

    let revenue: RevenueDashboardSummary | null = null;
    if (hasRevenueAll) {
      revenue = {
        scope: 'all',
        totalBilled: this.roundCurrency(raw.revenueAll?.totalBilled ?? 0),
        totalCollected: this.roundCurrency(raw.revenueAll?.totalCollected ?? 0),
        totalPending: this.roundCurrency(raw.revenueAll?.totalPending ?? 0),
        paidTicketsCount: raw.revenueAll?.paidTicketsCount ?? 0,
        partialTicketsCount: raw.revenueAll?.partialTicketsCount ?? 0,
        unpaidTicketsCount: raw.revenueAll?.unpaidTicketsCount ?? 0,
      };
    } else if (hasRevenueOwn) {
      revenue = {
        scope: 'own',
        myCollectedAmount: this.roundCurrency(
          raw.revenueOwn?.myCollectedAmount ?? 0,
        ),
        myPaymentsCount: raw.revenueOwn?.myPaymentsCount ?? 0,
      };
    }

    return {
      overview: {
        totalTickets,
        activeTickets,
        completedTickets,
        cancelledTickets,
        completionRate,
      },
      workflows: workflowStats,
      staffPerformance,
      recentActivity,
      revenue,
    };
  }

  private resolveLegacyStatusCategory(status: string): StatusCategory | null {
    switch (status) {
      case TicketStatus.RECEIVED:
        return StatusCategory.INITIAL;
      case TicketStatus.IN_PROGRESS:
        return StatusCategory.IN_PROGRESS;
      case TicketStatus.READY:
        return StatusCategory.READY;
      case TicketStatus.DELIVERED:
        return StatusCategory.COMPLETED;
      case TicketStatus.CANCELLED:
        return StatusCategory.CANCELLED;
      default:
        return null;
    }
  }

  async getAnalytics(
    orgId: string,
    userId: string,
    query: GetTicketAnalyticsQueryDto,
    revenueScope: { hasRevenueAll: boolean; hasRevenueOwn: boolean },
  ): Promise<TicketAnalyticsResponse> {
    const range = resolveAnalyticsRange({
      from: query.from,
      to: query.to,
      bucket: query.bucket,
      timezone: query.timezone,
    });

    const workflows = await this.workflowsService.listByOrg(orgId);
    const workflowStatusMap = new Map<string, Map<string, StatusCategory>>();
    for (const wf of workflows) {
      const statusMap = new Map<string, StatusCategory>();
      for (const s of wf.statuses) {
        statusMap.set(s.key, s.category);
      }
      workflowStatusMap.set(wf._id.toString(), statusMap);
    }

    const resolveCategory = (
      workflowId: Types.ObjectId | null | undefined,
      status: string,
      ticketStatusCategory?: StatusCategory | null,
    ): StatusCategory | null => {
      if (workflowId) {
        const wfCat = workflowStatusMap.get(workflowId.toString())?.get(status);
        if (wfCat) {
          return wfCat;
        }
      }
      const legacy = this.resolveLegacyStatusCategory(status);
      if (legacy) {
        return legacy;
      }
      return ticketStatusCategory ?? null;
    };

    const raw = await this.ticketsRepository.getAnalyticsRaw(orgId, {
      prevStartUtc: range.prevStartUtc,
      startUtc: range.startUtc,
      endExclusiveUtc: range.endExclusiveUtc,
      bucket: range.bucket,
      timezone: range.timezone,
      currentUserId: userId,
      includeRevenueAll: revenueScope.hasRevenueAll,
      includeRevenueOwn: revenueScope.hasRevenueOwn,
    });

    const createdByBucket = new Map<string, number>();
    const completedByBucket = new Map<string, number>();
    let currentCreated = 0;
    let previousCreated = 0;
    let currentCohortCompleted = 0;
    let previousCohortCompleted = 0;

    for (const row of raw.createdRows) {
      const { bucketDate, isCurrent, workflowId, status, statusCategory } =
        row._id;
      const cat =
        statusCategory ?? resolveCategory(workflowId, status, statusCategory);

      if (isCurrent) {
        currentCreated += row.count;
        if (cat === StatusCategory.COMPLETED) {
          currentCohortCompleted += row.count;
        }
        const bucketKey = formatDateInTimezone(bucketDate, range.timezone);
        createdByBucket.set(
          bucketKey,
          (createdByBucket.get(bucketKey) ?? 0) + row.count,
        );
      } else {
        previousCreated += row.count;
        if (cat === StatusCategory.COMPLETED) {
          previousCohortCompleted += row.count;
        }
      }
    }

    const seenCompletedCurrent = new Set<string>();
    const seenCompletedPrevious = new Set<string>();
    const seenCancelledCurrent = new Set<string>();
    const seenCancelledPrevious = new Set<string>();
    let currentCompleted = 0;
    let previousCompleted = 0;
    let currentCancelled = 0;
    let previousCancelled = 0;

    for (const ev of raw.statusHistoryEvents) {
      const cat = resolveCategory(ev.workflowId, ev.status);
      if (
        cat !== StatusCategory.COMPLETED &&
        cat !== StatusCategory.CANCELLED
      ) {
        continue;
      }

      const ticketIdStr = ev.ticketId.toString();
      const isCurrent = ev.changedAt >= range.startUtc;

      if (cat === StatusCategory.COMPLETED) {
        if (isCurrent) {
          if (!seenCompletedCurrent.has(ticketIdStr)) {
            seenCompletedCurrent.add(ticketIdStr);
            currentCompleted += 1;
            const bucketKey = formatDateInTimezone(
              ev.bucketDate,
              range.timezone,
            );
            completedByBucket.set(
              bucketKey,
              (completedByBucket.get(bucketKey) ?? 0) + 1,
            );
          }
        } else if (!seenCompletedPrevious.has(ticketIdStr)) {
          seenCompletedPrevious.add(ticketIdStr);
          previousCompleted += 1;
        }
      } else if (cat === StatusCategory.CANCELLED) {
        if (isCurrent) {
          if (!seenCancelledCurrent.has(ticketIdStr)) {
            seenCancelledCurrent.add(ticketIdStr);
            currentCancelled += 1;
          }
        } else if (!seenCancelledPrevious.has(ticketIdStr)) {
          seenCancelledPrevious.add(ticketIdStr);
          previousCancelled += 1;
        }
      }
    }

    const series = range.bucketStarts.map((bucketStart) => ({
      bucketStart,
      created: createdByBucket.get(bucketStart) ?? 0,
      completed: completedByBucket.get(bucketStart) ?? 0,
    }));

    const includeCollections =
      revenueScope.hasRevenueAll || revenueScope.hasRevenueOwn;

    let collections: { bucketStart: string; collected: number }[] | undefined;
    if (includeCollections) {
      const collectedByBucket = new Map<string, number>();
      for (const row of raw.collectionRows) {
        const bucketKey = formatDateInTimezone(row._id, range.timezone);
        collectedByBucket.set(
          bucketKey,
          this.roundCurrency(
            (collectedByBucket.get(bucketKey) ?? 0) + row.collected,
          ),
        );
      }
      collections = range.bucketStarts.map((bucketStart) => ({
        bucketStart,
        collected: collectedByBucket.get(bucketStart) ?? 0,
      }));
    }

    let revenue: RevenueDashboardSummary | undefined;
    if (revenueScope.hasRevenueAll) {
      revenue = {
        scope: 'all',
        totalBilled: this.roundCurrency(raw.revenueAll?.totalBilled ?? 0),
        totalCollected: this.roundCurrency(raw.revenueAll?.totalCollected ?? 0),
        totalPending: this.roundCurrency(raw.revenueAll?.totalPending ?? 0),
        paidTicketsCount: raw.revenueAll?.paidTicketsCount ?? 0,
        partialTicketsCount: raw.revenueAll?.partialTicketsCount ?? 0,
        unpaidTicketsCount: raw.revenueAll?.unpaidTicketsCount ?? 0,
      };
    } else if (revenueScope.hasRevenueOwn) {
      revenue = {
        scope: 'own',
        myCollectedAmount: this.roundCurrency(
          raw.revenueOwn?.myCollectedAmount ?? 0,
        ),
        myPaymentsCount: raw.revenueOwn?.myPaymentsCount ?? 0,
      };
    }

    return {
      range: {
        from: range.from,
        to: range.to,
        previousFrom: range.previousFrom,
        previousTo: range.previousTo,
        bucket: range.bucket,
        timezone: range.timezone,
      },
      kpis: {
        created: computeKpiMetric(currentCreated, previousCreated),
        completed: computeKpiMetric(currentCompleted, previousCompleted),
        cancelled: computeKpiMetric(currentCancelled, previousCancelled),
        completionRate: computeCompletionRateMetric(
          currentCohortCompleted,
          currentCreated,
          previousCohortCompleted,
          previousCreated,
        ),
      },
      series,
      ...(collections !== undefined ? { collections } : {}),
      ...(revenue !== undefined ? { revenue } : {}),
    };
  }
}
