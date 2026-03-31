import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";

interface StatusResponse {
  data: Status[];
  success: boolean;
  message: string;
  currentPage: number;
  totalPages: number;
  totalStatus: number;
  statusCount: number;
}

interface SingleStatusResponse {
  data: Status;
  success: boolean;
  message: string;
}

// Remove local Status interface and use the one from types
import { Status } from "@/types/status.type";

interface StatusInput {
  name: string;
  category: string;
  description: string;
  bgColor: string;
  color: string;
  icon: string;
}

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } =
  useApi();

const STATUS_QUERY_KEY = "/status" as const;

export const useStatuses = ({
  page = 0,
  limit = 10,
  search,
}: {
  page?: number;
  limit?: number;
  search?: string;
}) => {
  const queryKey = `${STATUS_QUERY_KEY}?page=${page}&limit=${limit}${
    search ? `&search=${search}` : ""
  }`;

  const { data, isPending, isError, error } = useGetQuery<StatusResponse>(
    queryKey,
    undefined,
    {
      placeholderData: keepPreviousData,
    }
  );

  return { data, isPending, isError, error };
};

export const useStatus = (id: string, enabled = true) => {
  const { data, isPending, isError, error } = useGetQuery<SingleStatusResponse>(
    `${STATUS_QUERY_KEY}/${id}`,
    undefined,
    { enabled }
  );

  return { data, isPending, isError, error };
};

export const useCreateStatus = () => {
  const {
    mutateAsync: createStatus,
    isPending,
    error,
  } = usePostMutation<SingleStatusResponse, StatusInput>(STATUS_QUERY_KEY, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === STATUS_QUERY_KEY ||
            queryKey.startsWith(`${STATUS_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { createStatus, isPending, error };
};

export const useUpdateStatus = (id: string) => {
  const {
    mutateAsync: updateStatus,
    isPending,
    error,
  } = usePatchMutation<SingleStatusResponse, Partial<StatusInput>>(
    `${STATUS_QUERY_KEY}/${id}`,
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          predicate: (query) => {
            const queryKey = query.queryKey[0] as string;
            return (
              queryKey === STATUS_QUERY_KEY ||
              queryKey === `${STATUS_QUERY_KEY}/${id}` ||
              queryKey.startsWith(`${STATUS_QUERY_KEY}?`)
            );
          },
          exact: false,
        });
      },
    }
  );

  return { updateStatus, isPending, error };
};

export const useDeleteStatus = ({ id }: { id: string }) => {
  const {
    mutateAsync: deleteStatus,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${STATUS_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === STATUS_QUERY_KEY ||
            queryKey.startsWith(`${STATUS_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return {
    deleteStatus,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

export type { Status, StatusInput, StatusResponse, SingleStatusResponse };
