import { useMutation, useQueryClient } from '@tanstack/react-query';
import { plansApi } from '../services/plansApi';
import showToast from '@rofodio/utils/show-toast';
import type { PlansRespose } from '../types/plan';

interface UseTogglePlanStatusParams {
  page?: number;
  limit?: number;
}

const useTogglePlanStatus = (params?: UseTogglePlanStatusParams) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => plansApi.updatePlanStatus(id, isActive),
    onSuccess: (data, { id, isActive }) => {
      if (data.acknowledged && data.modifiedCount > 0) {
        queryClient.setQueryData(['plans', params], (oldData: PlansRespose | undefined) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            plans: oldData.plans.map(plan => (plan._id === id ? { ...plan, isActive } : plan)),
          };
        });
        showToast('Plan status updated successfully', 'success');
      }
    },
    onError: (error: Error) => {
      console.error('Error toggling plan status:', error);
      showToast('Failed to update plan status', 'error');
    },
  });
};

export default useTogglePlanStatus;
