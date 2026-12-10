import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { apiClient } from '@/lib/api/client';
import { dashboardKeys } from '@/features/dashboard/api/dashboard-keys';
import { ticketKeys } from './ticket-keys';
import { Ticket, UpdateTicketPaymentPayload } from './types';
import { ApiErrorResponse } from './useCreateTicket';

export function useUpdateTicketPayment() {
  const queryClient = useQueryClient();

  return useMutation<
    Ticket,
    AxiosError<ApiErrorResponse>,
    UpdateTicketPaymentPayload
  >({
    mutationFn: async ({ id, ...payload }: UpdateTicketPaymentPayload) => {
      const response = await apiClient.patch(`/tickets/${id}/payment`, payload);
      return response.data?.data;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ticketKeys.detail(variables.id) });
      queryClient.invalidateQueries({ queryKey: ticketKeys.lists() });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.stats() });
    },
  });
}
