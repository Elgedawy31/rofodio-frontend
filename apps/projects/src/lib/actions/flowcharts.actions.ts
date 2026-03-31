import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";
import { BaseResponse, Pagination } from "@/types/response.types";
import { FlowChart } from "@/types/flowchart.type";

const FLOWCHARTS_QUERY_KEY = "/flowcharts" as const;

interface FlowchartsResponse extends BaseResponse<FlowChart[]> {
  pagination: Pagination;
}
interface FlowchartResponse extends BaseResponse<FlowChart> {
  pagination: Pagination;
}

interface FlowchartInputs {
  title: string;
  description: string;
  thumbnail?: string;
  project?: string;
  tags: string[];
  isFavorite?: boolean;
  url?: string;
}

export const useFlowcharts = function useFlowcharts({
  page = 1,
  limit = 10,
  search,
  project,
  isFavorite,
  tags,
}: {
  page?: number;
  limit?: number;
  search?: string;
  project?: string;
  isFavorite?: boolean;
  tags?: string[];
}) {
  const { useGetQuery } = useApi();

  const queryParams = new URLSearchParams();
  if (page) queryParams.set("page", String(page));
  if (limit) queryParams.set("limit", String(limit));
  if (search) queryParams.set("search", search);
  if (project) queryParams.set("project", project);
  if (isFavorite !== undefined) queryParams.set("isFavorite", String(isFavorite));
  if (tags && tags.length > 0) queryParams.set("tags", tags.join(","));

  const queryKey =
    queryParams.toString().length > 0 ? `${FLOWCHARTS_QUERY_KEY}?${queryParams.toString()}` : FLOWCHARTS_QUERY_KEY;

  const { data, isPending, isError, error } = useGetQuery<FlowchartsResponse>(queryKey, undefined, {
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    staleTime: 0,
  });

  return { data, isPending, isError, error };
};

export const useFlowchart = function useFlowchart(id: string, enabled = true) {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<FlowchartResponse>(
    `${FLOWCHARTS_QUERY_KEY}/${id}`,
    undefined,
    {
      enabled,
    }
  );

  return { data: data?.data, isPending, isError, error };
};

export const useCreateFlowchart = function useCreateFlowchart() {
  const { usePostMutation } = useApi();
  const {
    mutateAsync: createFlowchart,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePostMutation<FlowChart, FlowchartInputs>(FLOWCHARTS_QUERY_KEY, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === FLOWCHARTS_QUERY_KEY || queryKey.startsWith(`${FLOWCHARTS_QUERY_KEY}?`);
        },
        exact: false,
      });
    },
  });

  return { createFlowchart, isPending, error, isError, isSuccess };
};

export const useUpdateFlowchart = function useUpdateFlowchart(id: string) {
  const { usePatchMutation } = useApi();
  const {
    mutateAsync: updateFlowchart,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePatchMutation<FlowChart, Partial<FlowchartInputs>>(`${FLOWCHARTS_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === FLOWCHARTS_QUERY_KEY ||
            queryKey === `${FLOWCHARTS_QUERY_KEY}/${id}` ||
            queryKey.startsWith(`${FLOWCHARTS_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { updateFlowchart, isPending, error, isError, isSuccess };
};

export const useDeleteFlowchart = function useDeleteFlowchart(id: string) {
  const { useDeleteMutation } = useApi();
  const {
    mutateAsync: deleteFlowchart,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${FLOWCHARTS_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === FLOWCHARTS_QUERY_KEY || queryKey.startsWith(`${FLOWCHARTS_QUERY_KEY}?`);
        },
        exact: false,
      });
    },
  });

  return {
    deleteFlowchart,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

// Convenience hook for toggling favorite status
export const useToggleFlowchartFavorite = function useToggleFlowchartFavorite(id: string) {
  const { updateFlowchart, isPending, error, isError, isSuccess } = useUpdateFlowchart(id);

  const toggleFavorite = async (currentFavoriteStatus: boolean) => {
    return updateFlowchart({ isFavorite: !currentFavoriteStatus });
  };

  return { toggleFavorite, isPending, error, isError, isSuccess };
};

// Hook for bulk operations (if needed)
export const useBulkDeleteFlowcharts = function useBulkDeleteFlowcharts() {
  const { useDeleteMutation } = useApi();
  const {
    mutateAsync: bulkDeleteFlowcharts,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void, { ids: string[] }>(`${FLOWCHARTS_QUERY_KEY}/bulk`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === FLOWCHARTS_QUERY_KEY || queryKey.startsWith(`${FLOWCHARTS_QUERY_KEY}?`);
        },
        exact: false,
      });
    },
  });

  return {
    bulkDeleteFlowcharts,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
