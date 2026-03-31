import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";
import {
  type CategoryInput,
  type CategoryResponse,
  type CategoriesResponse,
} from "@/types/categories.types";

const CATEGORIES_QUERY_KEY = "/categories" as const;

export const useCategories = ({
  page = 1,
  limit = 10,
  search,
}: {
  page?: number;
  limit?: number;
  search?: string;
}) => {
  const { useGetQuery } = useApi();
  const queryKey = `${CATEGORIES_QUERY_KEY}?page=${page}&limit=${limit}${
    search ? `&search=${search}` : ""
  }`;

  const { data, isPending, isError, error } = useGetQuery<CategoriesResponse>(
    queryKey,
    undefined,
    {
      placeholderData: keepPreviousData,
    }
  );

  return { data, isPending, isError, error };
};

export const useCategory = (id: string, enabled = true) => {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<CategoryResponse>(
    `${CATEGORIES_QUERY_KEY}/${id}`,
    undefined,
    { enabled }
  );

  return { data, isPending, isError, error };
};

export const useCreateCategory = () => {
  const { usePostMutation } = useApi();
  const {
    mutateAsync: createCategory,
    isPending,
    error,
  } = usePostMutation<CategoryResponse, CategoryInput>(CATEGORIES_QUERY_KEY, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === CATEGORIES_QUERY_KEY ||
            queryKey.startsWith(`${CATEGORIES_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { createCategory, isPending, error };
};

export const useUpdateCategory = (id: string) => {
  const { usePatchMutation } = useApi();
  const {
    mutateAsync: updateCategory,
    isPending,
    error,
  } = usePatchMutation<CategoryResponse, Partial<CategoryInput>>(
    `${CATEGORIES_QUERY_KEY}/${id}`,
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          predicate: (query) => {
            const queryKey = query.queryKey[0] as string;
            return (
              queryKey === CATEGORIES_QUERY_KEY ||
              queryKey === `${CATEGORIES_QUERY_KEY}/${id}` ||
              queryKey.startsWith(`${CATEGORIES_QUERY_KEY}?`)
            );
          },
          exact: false,
        });
      },
    }
  );

  return { updateCategory, isPending, error };
};

export const useDeleteCategory = ({ id }: { id: string }) => {
  const { useDeleteMutation } = useApi();
  const {
    mutateAsync: deleteCategory,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${CATEGORIES_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === CATEGORIES_QUERY_KEY ||
            queryKey.startsWith(`${CATEGORIES_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return {
    deleteCategory,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
