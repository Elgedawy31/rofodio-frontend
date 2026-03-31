import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";
import { type projectInputs } from "@/lib/schemas/projectSchema";
import { BaseResponse, Pagination } from "@/types/response.types";
import { Project } from "@/types/project.type";

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } =
  useApi();

const PROJECTS_QUERY_KEY = "/projects" as const;

interface ProjectsResponse extends BaseResponse<Project[]> {
  pagination: Pagination;
}

interface ProjectResponse extends BaseResponse<Project> {
  pagination: null;
}

interface ChartResponse {
  data: {
    name: string;
    url: string;
  };
}
interface ChartInputs {
  name: string;
  url: string;
}
interface ChartUpdateInputs {
  chartUrl: string;
  data: {
    name: string;
    url: string;
  };
}

export const useProjects = ({
  page = 0,
  limit = 10,
  q = "",
  sort = "asc",
}: {
  page?: number;
  limit?: number;
  q?: string;
  sort?: string;
}) => {
  const queryKey = `${PROJECTS_QUERY_KEY}${q ? `/search?q=${q}` : ""}${
    q ? "&" : "?"
  }page=${page}&limit=${limit}&sort=${
    sort === "desc" ? "createdAt" : "-createdAt"
  } `;

  const { data, isPending, isError, error } = useGetQuery<ProjectsResponse>(
    queryKey,
    undefined,
    {
      placeholderData: keepPreviousData,
    }
  );

  return { data, isPending, isError, error };
};

export const useProject = (id: string, enabled = true) => {
  const { data, isPending, isError, error } = useGetQuery<ProjectResponse>(
    `${PROJECTS_QUERY_KEY}/${id}`,
    undefined,
    { enabled }
  );

  return { data, isPending, isError, error };
};

export const useCreateProject = () => {
  const {
    mutateAsync: createProject,
    isPending,
    error,
  } = usePostMutation<ProjectResponse, projectInputs>(PROJECTS_QUERY_KEY, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === PROJECTS_QUERY_KEY ||
            queryKey.startsWith(`${PROJECTS_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { createProject, isPending, error };
};

export const useUpdateProject = (id: string) => {
  const {
    mutateAsync: updateProject,
    isPending,
    error,
  } = usePatchMutation<ProjectResponse>(`${PROJECTS_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === PROJECTS_QUERY_KEY ||
            queryKey === `${PROJECTS_QUERY_KEY}/${id}` ||
            queryKey.startsWith(`${PROJECTS_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { updateProject, isPending, error };
};

export const useDeleteProject = ({ id }: { id: string }) => {
  const {
    mutateAsync: deleteProject,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${PROJECTS_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === PROJECTS_QUERY_KEY ||
            queryKey.startsWith(`${PROJECTS_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return {
    deleteProject,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

export const useAddProjectTeamMember = (projectId: string) => {
  const {
    mutateAsync: addTeamMember,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePostMutation<any, any>(
    `${PROJECTS_QUERY_KEY}/${projectId}/team-members`,
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          predicate: (query) => {
            const queryKey = query.queryKey[0] as string;
            return queryKey === `/projects/${projectId}`;
          },
          exact: false,
        });
      },
    }
  );

  return {
    addTeamMember,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

export const useInsertChart = ({ projectId }: { projectId: string }) => {
  const {
    mutateAsync: insertChart,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePostMutation<ChartResponse, ChartInputs>(
    `${PROJECTS_QUERY_KEY}/${projectId}/chart`,
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          predicate: (query) => {
            const queryKey = query.queryKey[0] as string;
            return queryKey === `${PROJECTS_QUERY_KEY}/${projectId}`;
          },
          exact: false,
        });
      },
    }
  );

  return { insertChart, isPending, error, isError, isSuccess };
};

export const useUpdateChart = ({ projectId }: { projectId: string }) => {
  const {
    mutateAsync: updateChart,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePatchMutation<ChartResponse, ChartUpdateInputs>(
    `${PROJECTS_QUERY_KEY}/${projectId}/chart`,
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          predicate: (query) => {
            const queryKey = query.queryKey[0] as string;
            return queryKey === `${PROJECTS_QUERY_KEY}/${projectId}`;
          },
          exact: false,
        });
      },
    }
  );

  return { updateChart, isPending, error, isError, isSuccess };
};

export const useDeleteChart = ({ projectId }: { projectId: string }) => {
  const {
    mutateAsync: deleteChart,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${PROJECTS_QUERY_KEY}/${projectId}/chart`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === `${PROJECTS_QUERY_KEY}/${projectId}`;
        },
        exact: false,
      });
    },
  });

  return {
    deleteChart,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
