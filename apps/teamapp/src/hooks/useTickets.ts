import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { TicketsApi } from "../services/ticketsApi";
import {
  UseTicketsParams,
  CreateTicket,
  CreateComment,
  SupportTicket,
} from "../types/tickets";

// Hook for fetching all tickets
export const useTickets = (params?: UseTicketsParams) => {
  return useQuery({
    queryKey: ["tickets", params],
    queryFn: () => TicketsApi.getTickets(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook for fetching a single ticket by ID
export const useTicket = (ticketId: string) => {
  return useQuery({
    queryKey: ["ticket", ticketId],
    queryFn: () => TicketsApi.getTicketById(ticketId),
    enabled: !!ticketId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook for creating a new ticket
export const useCreateTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ticketData: CreateTicket) =>
      TicketsApi.createTicket(ticketData),
    onSuccess: () => {
      // Invalidate and refetch tickets list
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
};

// Hook for updating a ticket
export const useUpdateTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateTicket> }) =>
      TicketsApi.updateTicket(id, data),
    onSuccess: (updatedTicket: SupportTicket) => {
      // Invalidate and refetch tickets list
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      // Update the specific ticket in cache
      queryClient.setQueryData(["ticket", updatedTicket.id], updatedTicket);
    },
  });
};

// Hook for deleting a ticket
export const useDeleteTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ticketId: string) => TicketsApi.deleteTicket(ticketId),
    onSuccess: (_, ticketId) => {
      // Invalidate and refetch tickets list
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      // Remove the specific ticket from cache
      queryClient.removeQueries({ queryKey: ["ticket", ticketId] });
    },
  });
};

// Hook for adding a comment to a ticket
export const useAddComment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      ticketId,
      comment,
    }: {
      ticketId: string;
      comment: CreateComment;
    }) => TicketsApi.addComment(ticketId, comment),
    onSuccess: (updatedTicket: SupportTicket) => {
      // Invalidate and refetch tickets list
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
      // Update the specific ticket in cache
      queryClient.setQueryData(["ticket", updatedTicket.id], updatedTicket);
    },
  });
};

// Main hook that combines all ticket operations
export const useTicketOperations = () => {
  const createTicket = useCreateTicket();
  const updateTicket = useUpdateTicket();
  const deleteTicket = useDeleteTicket();
  const addComment = useAddComment();

  return {
    createTicket,
    updateTicket,
    deleteTicket,
    addComment,
  };
};

export default useTickets;
