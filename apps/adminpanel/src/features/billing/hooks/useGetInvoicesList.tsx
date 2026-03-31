import { useQuery } from '@tanstack/react-query';
import { billingApi } from '../services/billingApi';

interface UseInvoicesParams {
  status?: string;
  limit?: number;
  subscription?: string;
  customer?: string;
  starting_after?: string;
  ending_before?: string;
}
const useGetInvoicesList = (params?: UseInvoicesParams) => {
  return useQuery({
    queryKey: ['invoices', params],
    queryFn: () => billingApi.getInvoicesList(params),
  });
};

export default useGetInvoicesList;
