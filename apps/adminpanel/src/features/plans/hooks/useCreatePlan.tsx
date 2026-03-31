import { useMutation, useQueryClient } from '@tanstack/react-query';
import { plansApi } from '../services/plansApi';
import type { PlanFormData } from '../types/plan';
import showToast from '@rofodio/utils/show-toast';

const useCreatePlan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (planData: PlanFormData) => plansApi.createPlan(planData),
    onSuccess: () => {
      showToast('Plan created successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['plans'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to create workspace. Please try again.';
      showToast(errorMessage, 'error');
    },
  });
};

export default useCreatePlan;
