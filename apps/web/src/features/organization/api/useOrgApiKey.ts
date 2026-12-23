import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';

export interface GeneratedApiKeyResponse {
  apiKey: string;
  apiKeyPrefix: string;
}

export function useGenerateMyApiKey() {
  const queryClient = useQueryClient();

  return useMutation<GeneratedApiKeyResponse, Error, void>({
    mutationFn: async () => {
      const response = await apiClient.post('/organizations/me/api-key');
      return response.data?.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization', 'me'] });
    },
  });
}

export function useRevokeMyApiKey() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, void>({
    mutationFn: async () => {
      await apiClient.delete('/organizations/me/api-key');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization', 'me'] });
    },
  });
}
