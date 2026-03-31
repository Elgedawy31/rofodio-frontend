import { useMutation, useQueryClient } from '@tanstack/react-query';
import { billingApi } from '../services/billingApi';
import type { Invoice } from '../types/billing';
import showToast from '@rofodio/utils/show-toast';

const useMarkInvoicePaid = () => {
  const queryClient = useQueryClient();

  return useMutation<Invoice, Error, string>({
    mutationFn: (id: string) => billingApi.markInvoicePaid(id),
    onSuccess: () => {
      showToast('Invoice renewed successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to renew invoice. Please try again.';
      showToast(errorMessage, 'error');
    },
  });
};

export default useMarkInvoicePaid;
