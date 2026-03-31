import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";
import { Task } from "@/types/task.type";

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } = useApi();

const TASKS_QUERY_KEY = "/tasks" as const;

export interface TaskResponse {
  data: Task[];
  success: boolean;
  message: string;
  pagination: {
    currentPage: number;
    limit: number;
    totalDocs: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface TaskInput {
  title: string;
  description: string;
  project?: string | null;
  job?: string | null;
  priority: "low" | "high" | "medium";
  startDate: string;
  endDate: string;
  status?: "pending" | "inProgress" | "onHold" | "completed" | "cancelled";
  order?: number;
  kanbanColumn?: string | null;
}

export const useTasks = ({
  page = 0,
  limit = 10,
  search,
  project,
  jobId,
  sort = "asc",
}: {
  page?: number;
  limit?: number;
  search?: string;
  project?: string;
  jobId?: string;
  sort?: string;
}) => {
  const queryKey = `${TASKS_QUERY_KEY}?page=${page}&limit=${limit}${
    search ? `&search=${search}` : ""
  } ${project ? `&project=${project}` : ""}${jobId ? `&job=${jobId}` : ""}${
    sort === "desc" ? "&sort=createdAt" : "&sort=-createdAt"
  }`;

  const { data, isPending, isError, error } = useGetQuery<TaskResponse>(queryKey, undefined, {
    placeholderData: keepPreviousData,
  });

  return { data, isPending, isError, error };
};

export const useTask = (id: string, enabled = true) => {
  const { data, isPending, isError, error } = useGetQuery<Task>(`${TASKS_QUERY_KEY}/${id}`, undefined, { enabled });

  return { data, isPending, isError, error };
};

export const useCreateTask = ({ projectId }: { projectId?: string }) => {
  const {
    mutateAsync: createTask,
    isPending,
    error,
  } = usePostMutation<Task, TaskInput>(TASKS_QUERY_KEY, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === TASKS_QUERY_KEY ||
            queryKey.startsWith(`${TASKS_QUERY_KEY}?`) ||
            (projectId && queryKey.startsWith(`/logs`) && queryKey.includes(projectId)) ||
            false
          );
        },
        exact: false,
      });
    },
  });

  return { createTask, isPending, error };
};

export const useUpdateTask = (id: string) => {
  const {
    mutateAsync: updateTask,
    isPending,
    error,
  } = usePatchMutation<Task, Partial<TaskInput>>(`${TASKS_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === TASKS_QUERY_KEY ||
            queryKey === `${TASKS_QUERY_KEY}/${id}` ||
            queryKey.startsWith(`${TASKS_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { updateTask, isPending, error };
};

export const useDeleteTask = ({ id, projectId }: { id: string; projectId?: string }) => {
  const {
    mutateAsync: deleteTask,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${TASKS_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === TASKS_QUERY_KEY ||
            queryKey === `${TASKS_QUERY_KEY}/${id}` ||
            queryKey.startsWith(`${TASKS_QUERY_KEY}?`) ||
            (projectId && queryKey.startsWith(`/logs`) && queryKey.includes(projectId)) ||
            false
          );
        },
        exact: false,
      });
    },
  });

  return {
    deleteTask,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

// Task notes hooks

export const usePushNote = ({ taskId }: { taskId: string }) => {
  const {
    mutateAsync: pushNote,
    isPending,
    error,
  } = usePostMutation<Task, TaskInput>(`${TASKS_QUERY_KEY}/${taskId}/note`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === TASKS_QUERY_KEY ||
            queryKey.startsWith(`${TASKS_QUERY_KEY}?`) ||
            (taskId && queryKey.startsWith(`/logs`) && queryKey.includes(taskId)) ||
            false
          );
        },
        exact: false,
      });
    },
  });

  return { pushNote, isPending, error };
};

export const useDeleteNote = ({ taskId, noteId }: { taskId: string; noteId: string }) => {
  const {
    mutateAsync: deleteNote,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<Task, TaskInput>(`${TASKS_QUERY_KEY}/${taskId}/note/${noteId}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === TASKS_QUERY_KEY ||
            queryKey === `${TASKS_QUERY_KEY}/${taskId}` ||
            queryKey.startsWith(`${TASKS_QUERY_KEY}?`) ||
            (taskId && queryKey.startsWith(`/logs`) && queryKey.includes(taskId)) ||
            false
          );
        },
        exact: false,
      });
    },
  });

  return {
    deleteNote,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
