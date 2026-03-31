import { api } from '@/shared/lib';
import type { CreateComment, CreateTicket, SupportTicket, SupportTicketListResponse, TicketComment } from '../types/tickets';

export const TicketsApi = {
  getTickets: async (params?: { page?: number; limit?: number; search?: string; sort?: string }): Promise<SupportTicketListResponse> => {
    const response = await api.get('/panel/support', { params });
    return response.data;
  },
  getTickettForSpecificWorkspaces: async (workspaceId: string): Promise<SupportTicketListResponse> => {
    const response = await api.get(`/panel/support/${workspaceId}`);
    return response.data;
  },
  getTicketById: async (id: string): Promise<SupportTicket> => {
    const response = await api.get(`/panel/support/${id}`);
    return response.data;
  },

  updateTicket: async (id: string, data: Partial<CreateTicket>): Promise<SupportTicket> => {
    const response = await api.patch(`/panel/support/${id}`, data);
    return response.data;
  },
  updateTicketStatusAndPriority: async (id: string, data: Partial<CreateTicket>): Promise<SupportTicket> => {
    const response = await api.patch(`/panel/support/${id}/status&priority`, data);
    return response.data;
  },
  addComment: async (supportId: string, data: CreateComment): Promise<TicketComment> => {
    const response = await api.post(`/panel/support/${supportId}/comments`, data);
    return response.data;
  },
};
