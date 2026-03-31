import { useQuery } from '@tanstack/react-query';
import { TicketsApi } from '../services/ticketsApi';

interface UseTicketsParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  status?: 'active' | 'inactive';
}

const useTickets = (params?: UseTicketsParams) => {
  return useQuery({
    queryKey: ['tickets', params],
    queryFn: () => TicketsApi.getTickets(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export default useTickets;
