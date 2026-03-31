import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";
import { BaseResponse, Pagination } from "@/types/response.types";
import { Warranty } from "@/types/warranty.type";

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } =
  useApi();

const WARRANTY_QUERY_KEY = "/warranty" as const;

export interface WarrantiesResponse extends BaseResponse<Warranty[]> {
  pagination: Pagination;
}
export interface WarrantyResponse extends BaseResponse<Warranty> {
  pagination: null;
}

export interface WarrantyInput {
  title: string;
  job: string;
  provider: string;
  startDate: string;
  endDate: string;
  note: string;
  documents?: string[];
  project?: string;
}

export const useWarranties = ({
  page = 0,
  limit = 10,
  search,
  projectId,
  jobId,
  sort = "desc",
}: {
  page?: number;
  limit?: number;
  search?: string;
  projectId?: string;
  jobId?: string;
  sort?: string;
}) => {
  const queryKey = `${WARRANTY_QUERY_KEY}?page=${page}&limit=${limit}${
    search ? `&search=${search}` : ""
  } ${projectId ? `&project=${projectId}` : ""} ${
    jobId ? `&job=${jobId}` : ""
  } `;

  const { data, isPending, isError, error } = useGetQuery<WarrantiesResponse>(
    queryKey,
    undefined,
    {
      placeholderData: keepPreviousData,
    }
  );

  return { data, isPending, isError, error };
};

export const useWarranty = (id: string, enabled = true) => {
  const { data, isPending, isError, error } = useGetQuery<WarrantyResponse>(
    `${WARRANTY_QUERY_KEY}/${id}`,
    undefined,
    { enabled }
  );

  return { data, isPending, isError, error };
};

export const useCreateWarranty = () => {
  const {
    mutateAsync: createWarranty,
    isPending,
    error,
  } = usePostMutation<WarrantyInput, WarrantyInput>(WARRANTY_QUERY_KEY, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === WARRANTY_QUERY_KEY ||
            queryKey.startsWith(`${WARRANTY_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { createWarranty, isPending, error };
};

export const useUpdateWarranty = (id: string) => {
  const {
    mutateAsync: updateWarranty,
    isPending,
    error,
  } = usePatchMutation<WarrantyInput, Partial<WarrantyInput>>(
    `${WARRANTY_QUERY_KEY}/${id}`,
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          predicate: (query) => {
            const queryKey = query.queryKey[0] as string;
            return (
              queryKey === WARRANTY_QUERY_KEY ||
              queryKey === `${WARRANTY_QUERY_KEY}/${id}` ||
              queryKey.startsWith(`${WARRANTY_QUERY_KEY}?`)
            );
          },
          exact: false,
        });
      },
    }
  );

  return { updateWarranty, isPending, error };
};

export const useDeleteWarranty = ({ id }: { id: string }) => {
  const {
    mutateAsync: deleteWarranty,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${WARRANTY_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === WARRANTY_QUERY_KEY ||
            queryKey.startsWith(`${WARRANTY_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return {
    deleteWarranty,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
