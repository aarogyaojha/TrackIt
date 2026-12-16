'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { DEFAULT_ACCENT_COLOR, DEFAULT_BRAND_COLOR } from '@trackit/types';
import { usePublicPlatformTheme } from '@/features/organization/api/usePublicPlatformTheme';
import { applyBrandColorToDocument } from '@/lib/theme/brand-theme';

interface BrandThemeContextValue {
  platformDefaultColor: string;
  platformDefaultAccentColor: string;
  activeBrandColor: string;
  activeAccentColor: string;
  setOverrideColors: (
    brandColor: string | null,
    accentColor: string | null,
  ) => void;
}

const BrandThemeContext = React.createContext<BrandThemeContextValue>({
  platformDefaultColor: DEFAULT_BRAND_COLOR,
  platformDefaultAccentColor: DEFAULT_ACCENT_COLOR,
  activeBrandColor: DEFAULT_BRAND_COLOR,
  activeAccentColor: DEFAULT_ACCENT_COLOR,
  setOverrideColors: () => {},
});

export function BrandThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { resolvedTheme } = useTheme();
  const { data: platformTheme } = usePublicPlatformTheme();
  const [overrideBrandColor, setOverrideBrandColor] = React.useState<
    string | null
  >(null);
  const [overrideAccentColor, setOverrideAccentColor] = React.useState<
    string | null
  >(null);

  const platformDefaultColor =
    platformTheme?.defaultBrandColor || DEFAULT_BRAND_COLOR;
  const platformDefaultAccentColor =
    platformTheme?.defaultAccentColor || DEFAULT_ACCENT_COLOR;
  const activeBrandColor = overrideBrandColor || platformDefaultColor;
  const activeAccentColor = overrideAccentColor || platformDefaultAccentColor;
  const isDark = resolvedTheme === 'dark';

  const setOverrideColors = React.useCallback(
    (brandColor: string | null, accentColor: string | null) => {
      setOverrideBrandColor(brandColor);
      setOverrideAccentColor(accentColor);
    },
    [],
  );

  React.useEffect(() => {
    applyBrandColorToDocument(activeBrandColor, activeAccentColor, isDark);
  }, [activeBrandColor, activeAccentColor, isDark]);

  const value = React.useMemo(
    () => ({
      platformDefaultColor,
      platformDefaultAccentColor,
      activeBrandColor,
      activeAccentColor,
      setOverrideColors,
    }),
    [
      platformDefaultColor,
      platformDefaultAccentColor,
      activeBrandColor,
      activeAccentColor,
      setOverrideColors,
    ],
  );

  return (
    <BrandThemeContext.Provider value={value}>
      {children}
    </BrandThemeContext.Provider>
  );
}

export function useBrandTheme() {
  return React.useContext(BrandThemeContext);
}

/**
 * Registers organization-specific brand & accent colors while the calling layout/page is mounted.
 * Resets to the platform defaults on unmount.
 */
export function useOverrideBrandColor(
  brandColor: string | null | undefined,
  accentColor?: string | null | undefined,
) {
  const { setOverrideColors } = useBrandTheme();

  React.useEffect(() => {
    setOverrideColors(brandColor ?? null, accentColor ?? null);
    return () => {
      setOverrideColors(null, null);
    };
  }, [brandColor, accentColor, setOverrideColors]);
}
