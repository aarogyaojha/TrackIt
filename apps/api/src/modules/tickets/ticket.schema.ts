import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { PaymentStatus, StatusCategory } from '@trackit/types';
import { toJsonTransform } from '../../common/database/schema-options';

export type TicketDocument = HydratedDocument<Ticket>;

@Schema({ _id: false })
export class TicketStatusHistoryItem {
  @Prop({
    type: String,
    required: true,
    trim: true,
  })
  status: string;

  @Prop({
    type: Date,
    required: true,
    default: () => new Date(),
  })
  changedAt: Date;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: false,
  })
  changedBy?: Types.ObjectId;
}

export const TicketStatusHistoryItemSchema =
  SchemaFactory.createForClass(TicketStatusHistoryItem);

@Schema({ _id: false })
export class TicketPaymentHistoryItem {
  @Prop({
    type: Number,
    required: true,
  })
  amountDelta: number;

  @Prop({
    type: Number,
    required: true,
    min: 0,
  })
  paidAmountAfter: number;

  @Prop({
    type: Number,
    required: false,
    min: 0,
  })
  priceAtTime?: number;

  @Prop({
    type: String,
    enum: PaymentStatus,
    required: true,
  })
  paymentStatus: PaymentStatus;

  @Prop({
    type: Date,
    required: true,
    default: () => new Date(),
  })
  recordedAt: Date;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: false,
  })
  recordedBy?: Types.ObjectId;
}

export const TicketPaymentHistoryItemSchema =
  SchemaFactory.createForClass(TicketPaymentHistoryItem);

@Schema({
  timestamps: true,
  toJSON: {
    transform: toJsonTransform,
  },
})
export class Ticket {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true,
  })
  organizationId: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Workflow',
    required: false,
    index: true,
  })
  workflowId?: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    uppercase: true,
    trim: true,
  })
  code: string;

  @Prop({
    type: String,
    required: true,
    trim: true,
  })
  customerName: string;

  @Prop({
    type: String,
    required: true,
    trim: true,
  })
  customerPhone: string;

  @Prop({
    type: String,
    required: true,
    trim: true,
  })
  itemDescription: string;

  @Prop({
    type: String,
    required: true,
    trim: true,
    default: 'received',
  })
  status: string;

  @Prop({
    type: String,
    enum: StatusCategory,
    required: false,
    index: true,
  })
  statusCategory?: StatusCategory;

  @Prop({
    type: [TicketStatusHistoryItemSchema],
    default: [],
  })
  statusHistory: TicketStatusHistoryItem[];

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: false,
  })
  createdBy?: Types.ObjectId;

  @Prop({
    type: Number,
    required: false,
    default: null,
    min: 0,
  })
  price?: number | null;

  @Prop({
    type: Number,
    required: true,
    default: 0,
    min: 0,
  })
  paidAmount: number;

  @Prop({
    type: String,
    enum: PaymentStatus,
    required: true,
    default: PaymentStatus.UNPAID,
  })
  paymentStatus: PaymentStatus;

  @Prop({
    type: Date,
    required: false,
  })
  paymentUpdatedAt?: Date;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'User',
    required: false,
  })
  paymentUpdatedBy?: Types.ObjectId;

  @Prop({
    type: [TicketPaymentHistoryItemSchema],
    default: [],
  })
  paymentHistory: TicketPaymentHistoryItem[];

  createdAt?: Date;
  updatedAt?: Date;
}

export const TicketSchema = SchemaFactory.createForClass(Ticket);

TicketSchema.index({ organizationId: 1, code: 1 }, { unique: true });
TicketSchema.index({ organizationId: 1, workflowId: 1 });
TicketSchema.index({ organizationId: 1, createdAt: 1 });
TicketSchema.index({ organizationId: 1, 'statusHistory.changedAt': 1 });
TicketSchema.index({ organizationId: 1, 'paymentHistory.recordedAt': 1 });
