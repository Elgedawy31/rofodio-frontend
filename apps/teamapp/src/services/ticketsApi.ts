import axios from "axios";
import Cookies from "js-cookie";
import {
  SupportTicketListResponse,
  SupportTicket,
  CreateTicket,
  CreateComment,
  UseTicketsParams,
} from "../types/tickets";

const getAuthHeaders = () => {
  const token = Cookies.get("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const TicketsApi = {
  // Get all tickets with optional parameters
  getTickets: async (
    params?: UseTicketsParams
  ): Promise<SupportTicketListResponse> => {
    const {
      page = 1,
      limit = 10,
      search,
      sort,
      status,
      priority,
      workspaceId,
    } = params || {};
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    if (search) queryParams.append("search", search);
    if (sort) queryParams.append("sort", sort);
    if (status) queryParams.append("status", status);
    if (priority) queryParams.append("priority", priority);

    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/workspaces/tickets/workspace/${workspaceId}?${queryParams.toString()}`,
      getAuthHeaders()
    );
    return response.data;
  },

  // Get single ticket by ID
  getTicketById: async (ticketId: string): Promise<SupportTicket> => {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/workspaces/tickets/${ticketId}`,
      getAuthHeaders()
    );
    return response.data;
  },

  // Create new ticket
  createTicket: async (ticketData: CreateTicket): Promise<SupportTicket> => {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/workspaces/tickets`,
      ticketData,
      getAuthHeaders()
    );
    return response.data;
  },

  // Update existing ticket
  updateTicket: async (
    id: string,
    data: Partial<CreateTicket>
  ): Promise<SupportTicket> => {
    const response = await axios.put(
      `${import.meta.env.VITE_API_BASE_URL}/tickets/${id}`,
      data,
      getAuthHeaders()
    );
    return response.data;
  },

  // Delete ticket
  deleteTicket: async (ticketId: string): Promise<void> => {
    await axios.delete(
      `${import.meta.env.VITE_API_BASE_URL}/tickets/${ticketId}`,
      getAuthHeaders()
    );
  },

  // Add comment to ticket
  addComment: async (
    ticketId: string,
    comment: CreateComment
  ): Promise<SupportTicket> => {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/workspaces/tickets/${ticketId}/comments`,
      comment,
      getAuthHeaders()
    );
    return response.data;
  },
};
