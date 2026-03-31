import { useQuery } from '@tanstack/react-query';
import { plansApi } from '../services/plansApi';

interface UsePlansParams {
  page?: number;
  limit?: number;
}
const useGetPlans = (params?: UsePlansParams) => {
  return useQuery({
    queryKey: ['plans', params],
    queryFn: () => plansApi.getPlans(params),
  });
};

export default useGetPlans;
