import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 30, // 30 minutes
      refetchOnWindowFocus: false,
      retry: 1,
    },
    mutations: {
      retry: 1,
    },
  },
});

export const queryKeys = {
  procedures: {
    all: ["procedures"] as const,
    list: (params?: Record<string, unknown>) => 
      [...queryKeys.procedures.all, "list", params] as const,
    detail: (id: string) => 
      [...queryKeys.procedures.all, "detail", id] as const,
    history: (id: string, params?: Record<string, unknown>) => 
      [...queryKeys.procedures.all, "history", id, params] as const,
    stats: (id: string, params?: Record<string, unknown>) => 
      [...queryKeys.procedures.all, "stats", id, params] as const,
    categories: () => 
      [...queryKeys.procedures.all, "categories"] as const,
    events: () => 
      [...queryKeys.procedures.all, "events"] as const,
    commands: () => 
      [...queryKeys.procedures.all, "commands"] as const,
  },
};

// Helper function to handle API errors in individual queries/mutations
export function handleApiError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return "An error occurred";
}
