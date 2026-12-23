import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { OrgStatus } from '@trackit/types';
import { toJsonTransform } from '../../common/database/schema-options';

export type OrganizationDocument = HydratedDocument<Organization>;

@Schema({
  timestamps: true,
  toJSON: {
    transform: toJsonTransform,
  },
})
export class Organization {
  @Prop({
    type: String,
    required: true,
    trim: true,
  })
  name: string;

  @Prop({
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  })
  slug: string;

  @Prop({
    type: String,
    enum: OrgStatus,
    default: OrgStatus.PENDING,
    required: true,
  })
  status: OrgStatus;

  @Prop({
    type: String,
    default: null,
  })
  brandColor?: string | null;

  @Prop({
    type: String,
    default: null,
  })
  accentColor?: string | null;

  @Prop({
    type: String,
    default: null,
  })
  apiKeyHash?: string | null;

  @Prop({
    type: String,
    default: null,
  })
  apiKeyPrefix?: string | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const OrganizationSchema = SchemaFactory.createForClass(Organization);
