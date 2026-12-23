import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { GeneratedApiKeyResponse } from '@/features/organization/api/useOrgApiKey';
import { apiClient } from '@/lib/api/client';
import { superadminKeys } from './superadmin-keys';
import { ApiErrorResponse } from './types';

export function useGenerateOrgApiKey(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation<
    GeneratedApiKeyResponse,
    AxiosError<ApiErrorResponse>,
    void
  >({
    mutationFn: async () => {
      const response = await apiClient.post(`/organizations/${orgId}/api-key`);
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

export function useRevokeOrgApiKey(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation<void, AxiosError<ApiErrorResponse>, void>({
    mutationFn: async () => {
      await apiClient.delete(`/organizations/${orgId}/api-key`);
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
