import { useQuery } from '@tanstack/react-query';
import { plansApi } from '../services/plansApi';

interface UseGetPlanByIdOptions {
  enabled?: boolean;
}

const useGetPlanById = (id: string, options?: UseGetPlanByIdOptions) => {
  return useQuery({
    queryKey: ['plans', id],
    queryFn: () => plansApi.getPlanById(id),
    enabled: !!id && (options?.enabled ?? true),
  });
};

export default useGetPlanById;
