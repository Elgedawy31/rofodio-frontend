import { useMutation } from '@tanstack/react-query';
import { plansApi } from '../services/plansApi';
import type { PlanFormData } from '../types/plan';
import showToast from '@rofodio/utils/show-toast';
import { queryClient } from '@/shared/lib';
import { predicate } from '@/shared/utils/predicate';

const useUpdatePlan = () => {
  return useMutation({
    mutationFn: ({ id, planData }: { id: string; planData: PlanFormData }) => plansApi.updatePlan(id, planData),
    onSuccess: () => {
      showToast('Plan updated successfully!', 'success');
      queryClient.refetchQueries({
        predicate: query => predicate({ query, key: 'plans' }),
        exact: false,
      });
    },
    onError: (error: any) => {
      console.error('Update plan error:', error);
      const errorMessage = error?.response?.data?.message || 'Failed to update plan. Please try again.';
      showToast(errorMessage, 'error');
    },
  });
};

export default useUpdatePlan;
