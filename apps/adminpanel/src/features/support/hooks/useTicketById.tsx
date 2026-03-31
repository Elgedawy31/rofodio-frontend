import { useQuery } from '@tanstack/react-query';
import { TicketsApi } from '../services/ticketsApi';

export const useTicketsById = (id: string) => {
  return useQuery({
    queryKey: ['ticket', { id }],
    queryFn: () => TicketsApi.getTicketById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export default useTicketsById;
