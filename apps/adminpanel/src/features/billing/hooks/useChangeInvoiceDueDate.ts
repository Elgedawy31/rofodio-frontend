import { useMutation, useQueryClient } from '@tanstack/react-query';
import { billingApi } from '../services/billingApi';
import type { Invoice } from '../types/billing';
import showToast from '@rofodio/utils/show-toast';

const useChangeInvoiceDueDate = () => {
  const queryClient = useQueryClient();

  return useMutation<Invoice, Error, { id: string; newDueDate: number }>({
    mutationFn: ({ id, newDueDate }) => billingApi.changeInvoiceDueDate(id, newDueDate),
    onSuccess: () => {
      showToast('Invoice due date changed successfully', 'success');
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to change invoice due date. Please try again.';
      showToast(errorMessage, 'error');
    },
  });
};

export default useChangeInvoiceDueDate;
