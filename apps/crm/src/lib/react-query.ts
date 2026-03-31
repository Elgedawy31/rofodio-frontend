import { QueryClient } from "@tanstack/react-query";
import { createRetryFn } from "@/utils/errorHandling";

// Create a custom retry function with exponential backoff
const retryFn = createRetryFn(3, 1000);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes
      refetchOnWindowFocus: false,
      retry: retryFn,
    },
    mutations: {
      retry: retryFn,
    },
  },
});

export const queryKeys = {
  procedures: {
    all: ["procedures"] as const,
    list: (params?: Record<string, unknown>) => [...queryKeys.procedures.all, "list", params] as const,
    detail: (id: string) => [...queryKeys.procedures.all, "detail", id] as const,
    history: (id: string, params?: Record<string, unknown>) =>
      [...queryKeys.procedures.all, "history", id, params] as const,
    stats: (id: string, params?: Record<string, unknown>) =>
      [...queryKeys.procedures.all, "stats", id, params] as const,
    categories: () => [...queryKeys.procedures.all, "categories"] as const,
    events: () => [...queryKeys.procedures.all, "events"] as const,
    commands: () => [...queryKeys.procedures.all, "commands"] as const,
  },
};

// Export error handling utilities for direct use in components
export { handleApiError, queryErrorHandler } from "@/utils/errorHandling";
