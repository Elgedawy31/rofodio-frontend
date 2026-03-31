import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from './dashboardApi';

interface UseDashboardParams {
  billingSummaryParams?: {
    created_gte: number;
    created_lte: number;
  };
}

const useDashboard = (params?: UseDashboardParams) => {
  const queryKey = ['dashboard', 'billing-summary', JSON.stringify(params?.billingSummaryParams)];

  const billingSummaryQuery = useQuery({
    queryKey,
    queryFn: () => (params?.billingSummaryParams ? dashboardApi.getBillingSummary(params.billingSummaryParams) : Promise.resolve(null)),
  });

  return {
    billingSummary: billingSummaryQuery?.data?.billingSummary,
    billingSummaryLoading: billingSummaryQuery.isLoading,
  };
};

export default useDashboard;
