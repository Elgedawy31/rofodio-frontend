import { useMutation } from '@tanstack/react-query';
import { billingApi } from '../services/billingApi';

interface GetInvoiceLinkVars {
  id: string;
}

const useGetInvoiceLink = () => {
  return useMutation({
    mutationFn: ({ id }: GetInvoiceLinkVars) => billingApi.getInvoiceLink(id),
  });
};

export default useGetInvoiceLink;
