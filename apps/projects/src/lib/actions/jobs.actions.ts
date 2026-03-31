import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";
import { type JobFormData } from "@/lib/schemas/job.schema";
import { Accounting } from "@/types/transaction.type";
import Media from "@/types/media.type";
import { Step } from "@/types/milestone.type";
import { BaseResponse, Pagination } from "@/types/response.types";
import Job from "@/types/job.type";

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } =
  useApi();

const JOBS_QUERY_KEY = "/jobs" as const;

interface Milestone {
  name: string;
  steps: Step[];
}

// export interface Job {
//   _id: string;
//   title: string;
//   description: string;
//   startDate: string;
//   estimatedEndDate: string;
//   budget: number;
//   teamManager: string;
//   tasks: any[];
//   media: Media[];
//   milestone: Milestone;
//   teamMembers: Array<{
//     _id: string;
//     userId: string;
//     user: {
//       name: {
//         first: string;
//         last: string;
//       };
//     };
//   }>;
//   tags: ("tag1" | "tag2" | "tag3")[];
//   createdAt: string;
//   updatedAt: string;
//   documents: Array<{
//     title: string;
//     type: string;
//     url: string;
//     size: number;
//     tags: any[];
//     _id: string;
//   }>;
//   accounting: Accounting;
// }

interface JobsResponse extends BaseResponse<Job[]> {
  pagination: Pagination;
}

interface JobResponse extends BaseResponse<Job> {
  pagination: null;
}

// export interface JobResponse {
//   data: Job[];
//   error: boolean;
//   message: string;
//   status: number;
//   pagination: {
//     currentPage: number;
//     hasNextPage: boolean;
//     hasPrevPage: boolean;
//     limit: number;
//     totalDocs: number;
//     totalPages: number;
//   };
// }

export const useJobs = ({
  page = 0,
  limit = 10,
  search,
  projectId,
  enabled = true,
}: {
  page?: number;
  limit?: number;
  search?: string;
  projectId?: string;
  enabled?: boolean;
}) => {
  const queryParams = new URLSearchParams();

  if (page) queryParams.set("page", String(page));
  if (limit) queryParams.set("limit", String(limit));
  if (search) queryParams.set("q", search);
  if (projectId) queryParams.set("project", projectId);

  const url =
    queryParams.toString().length > 0
      ? `${JOBS_QUERY_KEY}${search ? `/search` : ""}?${queryParams.toString()}`
      : `${JOBS_QUERY_KEY}`;

  const { data, isPending, isError, error } = useGetQuery<JobsResponse>(
    url,
    undefined,
    {
      placeholderData: keepPreviousData,
      enabled,
    }
  );

  return { data, isPending, isError, error };
};

export const useJob = (id: string, enabled = true) => {
  const { data, isPending, isError, error } = useGetQuery<JobResponse>(
    `${JOBS_QUERY_KEY}/${id}`,
    undefined,
    {
      enabled,
    }
  );

  return { data, isPending, isError, error };
};

export const useCreateJob = ({ projectId }: { projectId?: string }) => {
  const {
    mutateAsync: createJob,
    isPending,
    error,
  } = usePostMutation<JobResponse, JobFormData>(JOBS_QUERY_KEY, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === JOBS_QUERY_KEY ||
            queryKey === `/projects/${projectId}` ||
            queryKey.startsWith(`${JOBS_QUERY_KEY}?`) ||
            (projectId &&
              queryKey.startsWith(`/logs`) &&
              queryKey.includes(projectId)) ||
            false
          );
        },
        exact: false,
      });
    },
  });

  return { createJob, isPending, error };
};

export const useUpdateJob = (id: string | undefined, projectId?: string) => {
  const {
    mutateAsync: updateJob,
    isPending,
    error,
  } = usePatchMutation<JobResponse>(`${JOBS_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === JOBS_QUERY_KEY ||
            queryKey === `${JOBS_QUERY_KEY}/${id}` ||
            queryKey === `/projects/${projectId}` ||
            queryKey.startsWith(`${JOBS_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { updateJob, isPending, error };
};

export const useDeleteJob = ({
  id,
  projectId,
}: {
  id: string;
  projectId?: string;
}) => {
  const {
    mutateAsync: deleteJob,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${JOBS_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === JOBS_QUERY_KEY ||
            queryKey === `/projects/${projectId}` ||
            queryKey.startsWith(`${JOBS_QUERY_KEY}?`) ||
            (projectId &&
              queryKey.startsWith(`/logs`) &&
              queryKey.includes(projectId)) ||
            false
          );
        },
        exact: false,
      });
    },
  });

  return {
    deleteJob,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
