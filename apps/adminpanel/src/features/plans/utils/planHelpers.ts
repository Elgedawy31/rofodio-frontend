import { QueryClient } from '@tanstack/react-query';
import type { Plan } from '../types/plan';
import showToast from '@rofodio/utils/show-toast';

export const handlePlanUpdateSuccess = (updatedPlan: Plan, queryClient: QueryClient) => {
  showToast('Plan updated successfully!', 'success');
  queryClient.setQueryData(['plan', updatedPlan._id], updatedPlan);
  updatePlansArray(updatedPlan, queryClient);
};

export const updatePlansArray = (updatedPlan: Plan, queryClient: QueryClient) => {
  queryClient
    .getQueryCache()
    .findAll({ queryKey: ['plans'] })
    .forEach(query => {
      queryClient.setQueryData(query.queryKey, (oldData: Plan[] | undefined) =>
        oldData?.map(plan => (plan._id === updatedPlan._id ? updatedPlan : plan))
      );
    });
};

export const handlePlanUpdateError = (error: any) => {
  console.error('Update plan error:', error);
  const errorMessage = error?.response?.data?.message || 'Failed to update plan. Please try again.';
  showToast(errorMessage, 'error');
};
