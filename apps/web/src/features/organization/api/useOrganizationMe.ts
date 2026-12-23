import { useQuery } from '@tanstack/react-query';
import { OrgStatus } from '@trackit/types';
import { apiClient } from '@/lib/api/client';

export interface OrganizationMeResponse {
  id: string;
  name: string;
  slug: string;
  status: OrgStatus;
  brandColor?: string | null;
  accentColor?: string | null;
  apiKeyPrefix?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export function useOrganizationMe(enabled = true) {
  return useQuery<OrganizationMeResponse>({
    queryKey: ['organization', 'me'],
    queryFn: async () => {
      const response = await apiClient.get('/organizations/me');
      return response.data?.data;
    },
    enabled,
  });
}
