'use client';

import * as React from 'react';
import { toast } from 'sonner';
import {
  BrandColorPickerCard,
  BrandThemeSelection,
} from '@/components/BrandColorPickerCard';
import { useBrandTheme } from '@/components/BrandThemeProvider';
import { SHARED_BRAND_PICKER_COPY } from '@/features/organization/organization.constants';
import { SuperAdminOrganization, useUpdateOrgTheme } from '../api';
import { SUPERADMIN_COPY } from '../superadmin.constants';

export interface SuperAdminOrgThemeCardProps {
  org: SuperAdminOrganization;
}

export function SuperAdminOrgThemeCard({ org }: SuperAdminOrgThemeCardProps) {
  const { platformDefaultColor, platformDefaultAccentColor } = useBrandTheme();
  const updateOrgTheme = useUpdateOrgTheme(org.id);

  const handleSave = async (colors: BrandThemeSelection) => {
    try {
      await updateOrgTheme.mutateAsync({
        id: org.id,
        brandColor: colors.brandColor,
        accentColor: colors.accentColor,
      });
      toast.success(
        colors.brandColor === null && colors.accentColor === null
          ? SUPERADMIN_COPY.ORGANIZATIONS.DETAIL.BRAND_THEME_RESET_SUCCESS
          : SUPERADMIN_COPY.ORGANIZATIONS.DETAIL.BRAND_THEME_SAVE_SUCCESS,
      );
    } catch {
      toast.error(SUPERADMIN_COPY.ORGANIZATIONS.DETAIL.BRAND_THEME_ERROR);
    }
  };

  return (
    <BrandColorPickerCard
      title={SUPERADMIN_COPY.ORGANIZATIONS.DETAIL.BRAND_THEME_TITLE}
      description={
        SUPERADMIN_COPY.ORGANIZATIONS.DETAIL.BRAND_THEME_DESCRIPTION
      }
      currentColor={org.brandColor ?? null}
      currentAccentColor={org.accentColor ?? null}
      fallbackColor={platformDefaultColor}
      fallbackAccentColor={platformDefaultAccentColor}
      allowReset
      isSaving={updateOrgTheme.isPending}
      copy={SHARED_BRAND_PICKER_COPY}
      onSave={handleSave}
    />
  );
}
