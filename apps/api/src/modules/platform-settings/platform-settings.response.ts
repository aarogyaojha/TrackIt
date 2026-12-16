import { DEFAULT_ACCENT_COLOR, DEFAULT_BRAND_COLOR } from '@trackit/types';
import { PlatformSettingsDocument } from './platform-settings.schema';

export interface PlatformSettingsResponse {
  requireOrgApproval: boolean;
  defaultBrandColor: string;
  defaultAccentColor: string;
  updatedAt?: Date;
}

export interface PublicPlatformThemeResponse {
  defaultBrandColor: string;
  defaultAccentColor: string;
}

export function toPlatformSettingsResponse(
  settings: PlatformSettingsDocument,
): PlatformSettingsResponse {
  return {
    requireOrgApproval: settings.requireOrgApproval,
    defaultBrandColor: settings.defaultBrandColor ?? DEFAULT_BRAND_COLOR,
    defaultAccentColor: settings.defaultAccentColor ?? DEFAULT_ACCENT_COLOR,
    updatedAt: settings.updatedAt,
  };
}
