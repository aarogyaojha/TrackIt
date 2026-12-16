import { useInfiniteQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { ticketKeys } from './ticket-keys';
import { PaginatedTicketsResponse, TicketListParams } from './types';

export function useTickets(params: TicketListParams = {}) {
  return useInfiniteQuery<PaginatedTicketsResponse>({
    queryKey: ticketKeys.list(params),
    initialPageParam: 1,
    queryFn: async ({ pageParam }) => {
      const response = await apiClient.get('/tickets', {
        params: {
          page: pageParam,
          limit: params.limit,
          status: params.status || undefined,
          lifecycle: params.lifecycle || undefined,
          statusCategory: params.statusCategory || undefined,
          search: params.search?.trim() ? params.search.trim() : undefined,
        },
      });

      // API envelope returns { success: true, data: Ticket[], meta: { total, page, limit, totalPages } }
      return response.data;
    },
    getNextPageParam: (lastPage) =>
      lastPage.meta.page < lastPage.meta.totalPages
        ? lastPage.meta.page + 1
        : undefined,
  });
}
