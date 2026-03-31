import { SequenceResponse, SequencesResponse, SequencesQueryParams } from "@/types/sequences.types";
import { useApi } from "@/hooks/useApi";
import { keepPreviousData } from "@tanstack/react-query";
import { queryClient } from "../react-query";

const firstLvl = "/sequences";

export const useSequences = ({ page = 1, limit = 10, ...params }: SequencesQueryParams = {}) => {
  const { useGetQuery } = useApi();

  const queryParams = new URLSearchParams();
  queryParams.append("page", page.toString());
  queryParams.append("limit", limit.toString());

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      queryParams.append(key, value.toString());
    }
  });

  const { data, isPending, isError, error } = useGetQuery<SequencesResponse>(
    `${firstLvl}?${queryParams.toString()}`,
    undefined,
    {
      placeholderData: keepPreviousData,
    }
  );

  return { data, isPending, isError, error };
};

export const useGetSequenceById = (id: string, enabled = true) => {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<SequenceResponse>(`${firstLvl}/${id}`, undefined, {
    enabled,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
    refetchOnWindowFocus: false,
  });

  return { data, isPending, isError, error };
};

export const useDeleteSequence = ({ id }: { id: string | undefined }) => {
  const { useDeleteMutation } = useApi();
  const {
    mutateAsync: deleteSequence,
    isPending,
    error,
  } = useDeleteMutation<SequenceResponse>(`${firstLvl}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === firstLvl || queryKey.startsWith(`${firstLvl}?`);
        },
        exact: false,
      });
    },
  });

  return { deleteSequence, isPending, error };
};

export const useSequence = (id: string, enabled = true) => {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<SequenceResponse>(`${firstLvl}/${id}`, undefined, {
    enabled,
  });

  return { data, isPending, isError, error };
};
