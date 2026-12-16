import { BrandColorPickerCardCopy } from '@/components/BrandColorPickerCard';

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
