import { useQuery } from '@tanstack/react-query';
import { billingApi } from '../services/billingApi';

interface UseGetInvoiceByIdOptions {
  enabled?: boolean;
}

const useGetInvoiceById = (id: string, options?: UseGetInvoiceByIdOptions) => {
  return useQuery({
    queryKey: ['invoices', id],
    queryFn: () => billingApi.getInvoiceById(id),
    enabled: !!id && (options?.enabled ?? true),
  });
};

export default useGetInvoiceById;
