'use client';

import * as React from 'react';
import { toast } from 'sonner';
import {
  BrandColorPickerCard,
  BrandThemeSelection,
} from '@/components/BrandColorPickerCard';
import { useBrandTheme } from '@/components/BrandThemeProvider';
import { useOrganizationMe } from '../api/useOrganizationMe';
import { useUpdateOrganizationTheme } from '../api/useUpdateOrganizationTheme';
import {
  ORG_THEME_COPY,
  SHARED_BRAND_PICKER_COPY,
} from '../organization.constants';

export function OrgBrandThemeCard() {
  const { data: org } = useOrganizationMe();
  const { platformDefaultColor, platformDefaultAccentColor } = useBrandTheme();
  const updateTheme = useUpdateOrganizationTheme();

  const handleSave = async (colors: BrandThemeSelection) => {
    try {
      await updateTheme.mutateAsync(colors);
      toast.success(
        colors.brandColor === null && colors.accentColor === null
          ? ORG_THEME_COPY.RESET_SUCCESS
          : ORG_THEME_COPY.SAVE_SUCCESS,
      );
    } catch {
      toast.error(ORG_THEME_COPY.SAVE_ERROR);
    }
  };

  return (
    <BrandColorPickerCard
      title={ORG_THEME_COPY.TITLE}
      description={ORG_THEME_COPY.DESCRIPTION}
      currentColor={org?.brandColor ?? null}
      currentAccentColor={org?.accentColor ?? null}
      fallbackColor={platformDefaultColor}
      fallbackAccentColor={platformDefaultAccentColor}
      allowReset
      isSaving={updateTheme.isPending}
      copy={SHARED_BRAND_PICKER_COPY}
      onSave={handleSave}
    />
  );
}
