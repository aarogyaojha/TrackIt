import { useQuery } from '@tanstack/react-query';
import { DEFAULT_ACCENT_COLOR, DEFAULT_BRAND_COLOR } from '@trackit/types';
import { publicApi } from '@/lib/api/public-client';

export interface PublicPlatformThemeData {
  defaultBrandColor: string;
  defaultAccentColor: string;
}

export const PUBLIC_PLATFORM_THEME_QUERY_KEY = [
  'public-platform-theme',
] as const;

export function usePublicPlatformTheme() {
  return useQuery<PublicPlatformThemeData>({
    queryKey: PUBLIC_PLATFORM_THEME_QUERY_KEY,
    queryFn: async () => {
      const response = await publicApi.get<{
        success: boolean;
        data: PublicPlatformThemeData;
      }>('/platform-settings/public');
      return (
        response.data?.data ?? {
          defaultBrandColor: DEFAULT_BRAND_COLOR,
          defaultAccentColor: DEFAULT_ACCENT_COLOR,
        }
      );
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
