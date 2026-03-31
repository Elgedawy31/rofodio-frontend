import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";
import {
  type TagInput,
  type TagResponse,
  type TagsResponse,
} from "@/types/tags.types";

const TAGS_QUERY_KEY = "/tags" as const;

export const useTags = ({
  page = 1,
  limit = 10,
  search,
}: {
  page?: number;
  limit?: number;
  search?: string;
}) => {
  const { useGetQuery } = useApi();
  const queryKey = `${TAGS_QUERY_KEY}?page=${page}&limit=${limit}${
    search ? `&search=${search}` : ""
  }`;

  const { data, isPending, isError, error } = useGetQuery<TagsResponse>(
    queryKey,
    undefined,
    {
      placeholderData: keepPreviousData,
    }
  );

  return { data, isPending, isError, error };
};

export const useTag = (id: string, enabled = true) => {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<{
    data: TagResponse;
  }>(`${TAGS_QUERY_KEY}/${id}`, undefined, {
    enabled,
  });

  return { data, isPending, isError, error };
};

export const useCreateTag = () => {
  const { usePostMutation } = useApi();
  const {
    mutateAsync: createTag,
    isPending,
    error,
  } = usePostMutation<TagResponse, TagInput>(TAGS_QUERY_KEY, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === TAGS_QUERY_KEY ||
            queryKey.startsWith(`${TAGS_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { createTag, isPending, error };
};

export const useUpdateTag = (id: string) => {
  const { usePatchMutation } = useApi();
  const {
    mutateAsync: updateTag,
    isPending,
    error,
  } = usePatchMutation<TagResponse, Partial<TagInput>>(
    `${TAGS_QUERY_KEY}/${id}`,
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          predicate: (query) => {
            const queryKey = query.queryKey[0] as string;
            return (
              queryKey === TAGS_QUERY_KEY ||
              queryKey === `${TAGS_QUERY_KEY}/${id}` ||
              queryKey.startsWith(`${TAGS_QUERY_KEY}?`)
            );
          },
          exact: false,
        });
      },
    }
  );

  return { updateTag, isPending, error };
};

export const useDeleteTag = ({ id }: { id: string }) => {
  const { useDeleteMutation } = useApi();
  const {
    mutateAsync: deleteTag,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${TAGS_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === TAGS_QUERY_KEY ||
            queryKey.startsWith(`${TAGS_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return {
    deleteTag,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
