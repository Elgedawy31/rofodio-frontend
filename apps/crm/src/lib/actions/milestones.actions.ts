import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";
import { type Milestone, type Step } from "@/types/milestone.type";
import { BaseResponse, Pagination } from "@/types/response.types";

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } =
  useApi();

const MILESTONES_QUERY_KEY = "/milestones" as const;

export interface MilestoneInput {
  name: string;
  description: string;
  category: string;
  steps: Step[];
}
interface MilestonesResponse extends BaseResponse<Milestone[]> {
  pagination: Pagination;
}

interface MilestoneResponse extends BaseResponse<Milestone> {
  pagination: null;
}
export const useMilestones = ({
  page = 1,
  limit = 10,
  search,
}: {
  page?: number;
  limit?: number;
  search?: string;
}) => {
  const queryParams = new URLSearchParams();

  if (page) queryParams.set("page", String(page));
  if (limit) queryParams.set("limit", String(limit));
  if (search) queryParams.set("search", String(search));

  const queryKey =
    queryParams.toString().length > 0
      ? `${MILESTONES_QUERY_KEY}?${queryParams.toString()}`
      : MILESTONES_QUERY_KEY;

  const { data, isPending, isError, error } = useGetQuery<MilestonesResponse>(
    queryKey,
    undefined,
    {
      placeholderData: keepPreviousData,
    }
  );

  return { data, isPending, isError, error };
};

export const useMilestone = (id: string, enabled = true) => {
  const { data, isPending, isError, error } = useGetQuery<MilestoneResponse>(
    `${MILESTONES_QUERY_KEY}/${id}`,
    undefined,
    { enabled }
  );

  return { data, isPending, isError, error };
};

export const useCreateMilestone = () => {
  const {
    mutateAsync: createMilestone,
    isPending,
    error,
  } = usePostMutation<Milestone, MilestoneInput>(MILESTONES_QUERY_KEY, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === MILESTONES_QUERY_KEY ||
            queryKey.startsWith(`${MILESTONES_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { createMilestone, isPending, error };
};

export const useUpdateMilestone = (id: string) => {
  const {
    mutateAsync: updateMilestone,
    isPending,
    error,
  } = usePatchMutation<Milestone, Partial<MilestoneInput>>(
    `${MILESTONES_QUERY_KEY}/${id}`,
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          predicate: (query) => {
            const queryKey = query.queryKey[0] as string;
            return (
              queryKey === MILESTONES_QUERY_KEY ||
              queryKey === `${MILESTONES_QUERY_KEY}/${id}` ||
              queryKey.startsWith(`${MILESTONES_QUERY_KEY}?`)
            );
          },
          exact: false,
        });
      },
    }
  );

  return { updateMilestone, isPending, error };
};

export const useDeleteMilestone = ({ id }: { id: string }) => {
  const {
    mutateAsync: deleteMilestone,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${MILESTONES_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === MILESTONES_QUERY_KEY ||
            queryKey.startsWith(`${MILESTONES_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return {
    deleteMilestone,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
