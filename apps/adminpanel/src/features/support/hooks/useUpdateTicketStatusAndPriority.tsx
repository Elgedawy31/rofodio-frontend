import { useMutation } from '@tanstack/react-query';
import { TicketsApi } from '../services/ticketsApi';
import type { CreateTicket } from '../types/tickets';
import { predicate } from '@/shared/utils/predicate';
import { queryClient } from '@/shared/lib';

export const useUpdateSupportStatusAndPriority = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateTicket> }) => TicketsApi.updateTicketStatusAndPriority(id, data),
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: query => predicate({ query, key: 'tickets' }),
        exact: false,
      });
    },
  });
};

export default useUpdateSupportStatusAndPriority;
