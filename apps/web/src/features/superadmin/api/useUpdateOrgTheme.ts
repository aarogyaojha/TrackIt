import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { apiClient } from '@/lib/api/client';
import { superadminKeys } from './superadmin-keys';
import { ApiErrorResponse, SuperAdminOrganization } from './types';

export interface UpdateOrgThemePayload {
  id: string;
  brandColor: string | null;
  accentColor: string | null;
}

export function useUpdateOrgTheme(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation<
    SuperAdminOrganization,
    AxiosError<ApiErrorResponse>,
    UpdateOrgThemePayload
  >({
    mutationFn: async ({ id, brandColor, accentColor }) => {
      const response = await apiClient.patch(`/organizations/${id}/theme`, {
        brandColor,
        accentColor,
      });
      return response.data?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: superadminKeys.organizationDetail(orgId),
      });
      queryClient.invalidateQueries({
        queryKey: superadminKeys.organizations,
      });
    },
  });
}
