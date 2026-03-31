import { useQuery } from '@tanstack/react-query';
import { billingApi } from '../services/billingApi';

interface useBillingStaticsParams {
  created_gte?: number;
  created_lte?: number;
}

const useGetBillingStaticsList = (params?: useBillingStaticsParams) => {
  return useQuery({
    queryKey: ['billingStatics', params],
    queryFn: () => billingApi.getBillingStaticsList(params),
  });
};

export default useGetBillingStaticsList;
