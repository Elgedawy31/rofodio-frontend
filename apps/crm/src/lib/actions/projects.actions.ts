import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";
import { type projectInputs } from "@/lib/schemas/projectSchema";
import { BaseResponse, Pagination } from "@/types/response.types";
import { Project } from "@/types/project.type";

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } =
  useApi();

const PROJECTS_QUERY_KEY = "/projects" as const;

interface ProjectResponse extends BaseResponse<Project[]> {
  pagination: Pagination;
}

export const useProjects = ({
  page = 1,
  limit = 10,
  search,
  contact,
}: {
  page?: number;
  limit?: number;
  search?: string;
  contact?: string;
}) => {
  const queryParams = new URLSearchParams();

  if (page) queryParams.set("page", String(page));
  if (limit) queryParams.set("limit", String(limit));
  if (search) queryParams.set("search", String(search));
  if (contact) queryParams.set("contact", String(contact));

  const queryKey =
    queryParams.toString().length > 0
      ? `${PROJECTS_QUERY_KEY}?${queryParams.toString()}`
      : PROJECTS_QUERY_KEY;

  const { data, isPending, isError, error } = useGetQuery<ProjectResponse>(
    queryKey,
    undefined,
    {
      placeholderData: keepPreviousData,
    }
  );

  return { data, isPending, isError, error };
};

export const useProject = (id: string, enabled = true) => {
  const { data, isPending, isError, error } = useGetQuery<Project>(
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
  } = usePostMutation<Project, projectInputs>(PROJECTS_QUERY_KEY, {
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
  } = usePatchMutation<Project, Partial<projectInputs>>(
    `${PROJECTS_QUERY_KEY}/${id}`,
    {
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
    }
  );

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
