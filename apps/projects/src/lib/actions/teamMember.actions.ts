import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } =
  useApi();

const TEAM_MEMBERS_QUERY_KEY = "/team-members" as const;

export interface MemberNote {
  writer: {
    name: {
      first: string;
      last: string;
    };
    _id: string;
    fullName: string;
    id: string;
  };
  note: string;
  _id: string;
  createdAt: string;
  updatedAt: string;
}
export interface TeamMember {
  _id: string;
  position: string;
  startDate?: string;
  estimatedEndDate?: string;
  accessLevel: "standard_access" | "admin_access" | "limited_access";
  responsibilities: ("planing" | "management" | "resource" | "reporting")[];
  user: {
    name: {
      first: string;
      last: string;
    };
    _id: string;
    fullName: string;
    id: string;
    email: string;
  };
  projectId?: string;
  createdAt: string;
  updatedAt: string;
  notes: MemberNote[];
}

export interface TeamMemberResponse {
  data: { teamMember: TeamMember };
  success: boolean;
  message: string;
  currentPage?: number;
  totalPages?: number;
  totalMembers?: number;
  membersCount?: number;
}

export interface TeamMembersResponse {
  data: TeamMember[];
  success: boolean;
  message: string;
  currentPage: number;
  totalPages: number;
  totalMembers: number;
  membersCount: number;
}

export interface TeamMemberInput {
  position: string;
  accessLevel: "standard_access" | "admin_access" | "limited_access";
  responsibilities: (
    | "project_planning"
    | "team_management"
    | "resource_allocation"
    | "reporting"
  )[];
  user?: string;
  project?: string;
  job?: string;
}

export const useTeamMembers = ({
  page = 0,
  limit = 10,
  search,
  projectId,
}: {
  page?: number;
  limit?: number;
  search?: string;
  projectId?: string;
}) => {
  const queryKey = `${TEAM_MEMBERS_QUERY_KEY}?page=${page}&limit=${limit}&${
    projectId ? `project=${projectId}` : ""
  }&${search ? `&search=${search}` : ""}`;

  const { data, isPending, isError, error } = useGetQuery<TeamMembersResponse>(
    queryKey,
    undefined,
    {
      placeholderData: keepPreviousData,
    }
  );

  return { data, isPending, isError, error };
};

export const useTeamMember = (id: string, enabled = true) => {
  const { data, isPending, isError, error } = useGetQuery<TeamMemberResponse>(
    `${TEAM_MEMBERS_QUERY_KEY}/${id}`,
    undefined,
    { enabled }
  );

  return { data, isPending, isError, error };
};

export const useCreateTeamMember = ({
  projectId,
  jobId,
}: {
  projectId?: string;
  jobId?: string;
}) => {
  const {
    mutateAsync: createTeamMember,
    isPending,
    error,
  } = usePostMutation<TeamMember, TeamMemberInput>(TEAM_MEMBERS_QUERY_KEY, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === TEAM_MEMBERS_QUERY_KEY ||
            queryKey === `/projects/${projectId}` ||
            queryKey === `/jobs/${jobId}` ||
            queryKey.startsWith(`${TEAM_MEMBERS_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { createTeamMember, isPending, error };
};

export const useUpdateTeamMember = (
  id: string,
  projectId?: string,
  jobId?: string
) => {
  const {
    mutateAsync: updateTeamMember,
    isPending,
    error,
  } = usePatchMutation<TeamMember, Partial<TeamMemberInput>>(
    `${TEAM_MEMBERS_QUERY_KEY}/${id}`,
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          predicate: (query) => {
            const queryKey = query.queryKey[0] as string;
            return (
              queryKey === TEAM_MEMBERS_QUERY_KEY ||
              queryKey === `${TEAM_MEMBERS_QUERY_KEY}/${id}` ||
              queryKey === `/projects/${projectId}` ||
              queryKey === `/jobs/${jobId}` ||
              queryKey.startsWith(`${TEAM_MEMBERS_QUERY_KEY}?`)
            );
          },
          exact: false,
        });
      },
    }
  );

  return { updateTeamMember, isPending, error };
};

export const useDeleteTeamMember = ({
  id,
  projectId,
  jobId,
}: {
  id: string;
  projectId?: string;
  jobId?: string;
}) => {
  const {
    mutateAsync: deleteTeamMember,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${TEAM_MEMBERS_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === TEAM_MEMBERS_QUERY_KEY ||
            queryKey === `/projects/${projectId}` ||
            queryKey === `/jobs/${jobId}` ||
            queryKey.startsWith(`${TEAM_MEMBERS_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return {
    deleteTeamMember,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

export const useCreateMemberNote = ({ id }: { id: string }) => {
  const {
    mutateAsync: createMemberNote,
    isPending,
    error,
  } = usePostMutation(`${TEAM_MEMBERS_QUERY_KEY}/${id}/notes`, {
    onSuccess: () => {
      //   queryClient.refetchQueries({
      //     predicate: (query) =>
      //       (query.queryKey[0] as string).startsWith(TEAM_MEMBERS_QUERY_KEY),
      //   });
    },
  });

  return { createMemberNote, isPending, error };
};
export const useDeleteMemberNote = ({
  id,
  noteId,
}: {
  id: string;
  noteId: string;
}) => {
  const {
    mutateAsync: deleteMemberNote,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(
    `${TEAM_MEMBERS_QUERY_KEY}/${id}/notes?noteId=${noteId}`,
    {
      // onSuccess: () => {
      //   queryClient.refetchQueries({
      //     predicate: (query) =>
      //       (query.queryKey[0] as string).startsWith(TEAM_MEMBERS_QUERY_KEY),
      //     exact: false,
      //   });
      // },
    }
  );

  return {
    deleteMemberNote,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
