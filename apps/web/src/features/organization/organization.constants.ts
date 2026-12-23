import { BrandColorPickerCardCopy } from '@/components/BrandColorPickerCard';
import { OrgApiKeyCardCopy } from '@/components/OrgApiKeyCard';

export const SHARED_BRAND_PICKER_COPY: BrandColorPickerCardCopy = {
  PRESETS_LABEL: 'Color Pair Presets',
  PRIMARY_COLOR_LABEL: 'Primary Color',
  SECONDARY_COLOR_LABEL: 'Secondary / Accent Color',
  HEX_PLACEHOLDER: '#6D28D9',
  SECONDARY_HEX_PLACEHOLDER: '#3B28D6',
  HEX_INVALID_ERROR: 'Enter a valid 6-digit hex color (e.g. #6D28D9)',
  PREVIEW_LABEL: 'Live Preview',
  PREVIEW_BUTTON: 'Primary Action',
  PREVIEW_BADGE: 'Accent Badge',
  SAVE_BUTTON: 'Save Brand Colors',
  SAVING_BUTTON: 'Saving...',
  RESET_BUTTON: 'Reset to Platform Default',
};

export const ORG_THEME_COPY = {
  TITLE: 'Brand Appearance',
  DESCRIPTION:
    'Customize your primary and secondary brand colors across your team dashboard and customer-facing tracking pages.',
  SAVE_SUCCESS: 'Organization brand colors updated.',
  RESET_SUCCESS: 'Organization brand colors reset to platform defaults.',
  SAVE_ERROR: 'Failed to update organization brand colors.',
} as const;

export const SHARED_API_KEY_COPY: OrgApiKeyCardCopy = {
  TITLE: 'Integration API Key',
  DESCRIPTION:
    'Connect external apps like Chowk to look up ticket statuses for this organization.',
  STATUS_ACTIVE: 'Active',
  STATUS_NONE: 'Not Configured',
  PREFIX_LABEL: 'Active Key Prefix',
  NO_KEY_HINT:
    'No API key has been generated yet. Generate one to authenticate integration requests.',
  REVEAL_WARNING:
    'Copy this API key now — for security, it will not be shown again.',
  COPY_BUTTON: 'Copy Key',
  COPIED_LABEL: 'Copied',
  DISMISS_REVEAL_BUTTON: 'Yes, I copied it',
  GENERATE_BUTTON: 'Generate API Key',
  GENERATING_BUTTON: 'Generating...',
  ROTATE_BUTTON: 'Rotate Key',
  ROTATING_BUTTON: 'Rotating...',
  REVOKE_BUTTON: 'Revoke Key',
  REVOKING_BUTTON: 'Revoking...',
  ROTATE_DIALOG_TITLE: 'Rotate API Key?',
  ROTATE_DIALOG_DESCRIPTION:
    'Generating a new API key will immediately invalidate the current key. Any integrations using the old key will stop working until updated.',
  ROTATE_DIALOG_CONFIRM: 'Rotate Key',
  REVOKE_DIALOG_TITLE: 'Revoke API Key?',
  REVOKE_DIALOG_DESCRIPTION:
    'This will immediately disable the current API key. Integrations using it will lose access until a new key is generated.',
  REVOKE_DIALOG_CONFIRM: 'Revoke Key',
  CANCEL_BUTTON: 'Cancel',
  ENDPOINT_LABEL: 'Integration Endpoint',
  HEADER_LABEL: 'Auth Header',
};

export const ORG_API_KEY_TOAST = {
  GENERATE_SUCCESS: 'API key generated. Copy it now before leaving this page.',
  GENERATE_ERROR: 'Failed to generate API key.',
  REVOKE_SUCCESS: 'API key revoked.',
  REVOKE_ERROR: 'Failed to revoke API key.',
} as const;
