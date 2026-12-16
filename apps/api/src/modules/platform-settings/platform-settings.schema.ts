import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';
import { DEFAULT_ACCENT_COLOR, DEFAULT_BRAND_COLOR } from '@trackit/types';
import { toJsonTransform } from '../../common/database/schema-options';

export type PlatformSettingsDocument = HydratedDocument<PlatformSettings>;

@Schema({
  timestamps: true,
  toJSON: {
    transform: toJsonTransform,
  },
})
export class PlatformSettings {
  @Prop({
    type: Boolean,
    default: true,
  })
  requireOrgApproval: boolean;

  @Prop({
    type: String,
    default: DEFAULT_BRAND_COLOR,
  })
  defaultBrandColor: string;

  @Prop({
    type: String,
    default: DEFAULT_ACCENT_COLOR,
  })
  defaultAccentColor: string;

  createdAt?: Date;
  updatedAt?: Date;
}

export const PlatformSettingsSchema =
  SchemaFactory.createForClass(PlatformSettings);
