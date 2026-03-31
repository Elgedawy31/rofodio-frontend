import type { UseQueryOptions } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import { plansApi } from '../services/plansApi';
import type { WorkspacesByPlanIdResponse } from '../types/plan';

const useGetWorkspacesByPlanId = (planId: string, options?: UseQueryOptions<WorkspacesByPlanIdResponse>) => {
  return useQuery<WorkspacesByPlanIdResponse>({
    queryKey: ['planWorkspaces', planId],
    queryFn: () => plansApi.getWorkspacesByPlanId(planId),
    ...options,
  });
};

export default useGetWorkspacesByPlanId;
