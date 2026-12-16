'use client';

import * as React from 'react';
import { DEFAULT_ACCENT_COLOR, DEFAULT_BRAND_COLOR } from '@trackit/types';
import { toast } from 'sonner';
import {
  BrandColorPickerCard,
  BrandThemeSelection,
} from '@/components/BrandColorPickerCard';
import { SHARED_BRAND_PICKER_COPY } from '@/features/organization/organization.constants';
import { usePlatformSettings, useUpdatePlatformSettings } from '../api';
import { SUPERADMIN_COPY } from '../superadmin.constants';

export function PlatformBrandThemeCard() {
  const { data: settings } = usePlatformSettings();
  const updateSettings = useUpdatePlatformSettings();

  const handleSave = async (colors: BrandThemeSelection) => {
    const targetPrimary = colors.brandColor || DEFAULT_BRAND_COLOR;
    const targetSecondary = colors.accentColor || DEFAULT_ACCENT_COLOR;
    try {
      await updateSettings.mutateAsync({
        defaultBrandColor: targetPrimary,
        defaultAccentColor: targetSecondary,
      });
      toast.success(SUPERADMIN_COPY.SETTINGS.BRAND_THEME_SUCCESS);
    } catch {
      toast.error(SUPERADMIN_COPY.SETTINGS.BRAND_THEME_ERROR);
    }
  };

  const currentPrimary = settings?.defaultBrandColor ?? DEFAULT_BRAND_COLOR;
  const currentSecondary =
    settings?.defaultAccentColor ?? DEFAULT_ACCENT_COLOR;

  return (
    <BrandColorPickerCard
      title={SUPERADMIN_COPY.SETTINGS.BRAND_THEME_TITLE}
      description={SUPERADMIN_COPY.SETTINGS.BRAND_THEME_DESCRIPTION}
      currentColor={currentPrimary}
      currentAccentColor={currentSecondary}
      fallbackColor={DEFAULT_BRAND_COLOR}
      fallbackAccentColor={DEFAULT_ACCENT_COLOR}
      allowReset={
        currentPrimary.toUpperCase() !== DEFAULT_BRAND_COLOR ||
        currentSecondary.toUpperCase() !== DEFAULT_ACCENT_COLOR
      }
      isSaving={updateSettings.isPending}
      copy={SHARED_BRAND_PICKER_COPY}
      onSave={handleSave}
    />
  );
}
