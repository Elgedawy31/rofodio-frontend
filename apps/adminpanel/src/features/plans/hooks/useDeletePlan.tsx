import { useMutation, useQueryClient } from '@tanstack/react-query';
import { plansApi } from '../services/plansApi';
import showToast from '@rofodio/utils/show-toast';

const useDeletePlan = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => plansApi.deletePlan(id),
    onSuccess: () => {
      showToast('Plan deleted successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['plans'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to delete workspace. Please try again.';
      showToast(errorMessage, 'error');
    },
  });
};

export default useDeletePlan;
