import { useMutation, useQueryClient } from '@tanstack/react-query';
import { billingApi } from '../services/billingApi';
import type { Invoice } from '../types/billing';
import showToast from '@rofodio/utils/show-toast';

const useSuspendInvoice: () => ReturnType<typeof useMutation<Invoice, Error, string>> = () => {
  const queryClient = useQueryClient();

  return useMutation<Invoice, Error, string>({
    mutationFn: (id: string) => billingApi.suspendInvoice(id),
    onSuccess: () => {
      showToast('Invoice suspended successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to suspend invoice. Please try again.';
      showToast(errorMessage, 'error');
    },
  });
};

export default useSuspendInvoice;
