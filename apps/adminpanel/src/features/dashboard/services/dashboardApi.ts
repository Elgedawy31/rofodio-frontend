import { api } from '@/shared/lib';
import type { BillingSummary } from '../types/dashboard';

export const dashboardApi = {
  getBillingSummary: async (params: { created_gte: number; created_lte: number }): Promise<BillingSummary> => {
    const response = await api.get('/panel/billing/summary', {
      params,
    });
    return response.data;
  },
};
