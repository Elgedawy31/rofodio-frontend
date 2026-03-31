import { useMutation, useQueryClient } from '@tanstack/react-query';
import { billingApi } from '../services/billingApi';
import showToast from '@rofodio/utils/show-toast';

const useDeleteInvoice = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => billingApi.deleteInvoice(id),
    onSuccess: () => {
      showToast('Invoice deleted successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to delete invoice. Please try again.';
      showToast(errorMessage, 'error');
    },
  });
};

export default useDeleteInvoice;
