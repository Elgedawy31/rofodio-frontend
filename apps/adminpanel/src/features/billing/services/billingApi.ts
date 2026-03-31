import api from '@/shared/lib/api';
import type { BillingSummaryResponse, Invoice, InvoiceListResponse } from '../types/billing';

export const billingApi = {
  getInvoicesList: async (params?: { status?: string; limit?: number; subscription?: string; customer?: string }): Promise<InvoiceListResponse> => {
    const response = await api.get('/panel/billing/invoices/list', { params });
    return response.data;
  },

  getInvoiceById: async (id: string): Promise<Invoice | null> => {
    const response = await api.get<Invoice>(`/panel/billing/invoices/${id}`);
    return response.data;
  },

  getBillingStaticsList: async (params?: { created_gte?: number; created_lte?: number }): Promise<BillingSummaryResponse> => {
    const response = await api.get('/panel/billing/summary', { params });
    return response.data;
  },

  deleteInvoice: async (id: string): Promise<void> => {
    await api.delete(`/panel/billing/invoices/${id}`);
  },

  suspendInvoice: async (id: string): Promise<Invoice> => {
    const response = await api.patch<Invoice>(`/panel/billing/invoices/${id}/suspend`);
    return response.data;
  },

  markInvoicePaid: async (id: string): Promise<Invoice> => {
    const response = await api.patch<Invoice>(`/panel/billing/invoices/${id}/pay`);
    return response.data;
  },

  changeInvoiceDueDate: async (id: string, newDueDate: number): Promise<Invoice> => {
    const response = await api.patch<Invoice>(`/panel/billing/invoices/${id}/due`, { newDueDate });
    return response.data;
  },

  getInvoiceLink: async (id: string): Promise<string> => {
    const response = await api.get<string>(`/panel/billing/invoices/${id}/link`);
    return response.data;
  },
};
