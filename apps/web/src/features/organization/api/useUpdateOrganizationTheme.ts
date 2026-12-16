import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BrandThemeSelection } from '@/components/BrandColorPickerCard';
import { apiClient } from '@/lib/api/client';
import { OrganizationMeResponse } from './useOrganizationMe';

export function useUpdateOrganizationTheme() {
  const queryClient = useQueryClient();

  return useMutation<OrganizationMeResponse, Error, BrandThemeSelection>({
    mutationFn: async (colors: BrandThemeSelection) => {
      const response = await apiClient.patch('/organizations/me/theme', colors);
      return response.data?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization', 'me'] });
    },
  });
}
