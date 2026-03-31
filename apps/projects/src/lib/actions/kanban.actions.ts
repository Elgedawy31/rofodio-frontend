import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";
import { BaseResponse, Pagination } from "@/types/response.types";

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } =
  useApi();

const KANBAN_QUERY_KEY = "/kanban" as const;

interface KanbanColumn {
  title: string;
  order: number;
  tasks: any[]; // Replace `any` with a specific task type if available
  isDefault: boolean;
  _id: string;
}

interface KanbanSettings {
  workflow: "simple";
}

interface KanbanResponse {
  data: {
    settings: KanbanSettings;
    _id: string;
    title: string;
    columns: KanbanColumn[];
    ownerModel: string;
    owner: string;
    createdAt: string;
    updatedAt: string;
    id: string;
  }[];
}
export const useKanban = ({
  entityId,
  owner,
  enabled = true,
  fields,
}: {
  owner?: string;
  entityId?: string;
  enabled?: boolean;
  fields?: string;
}) => {
  const queryParams = new URLSearchParams();
  if (owner) queryParams.set("owner", String(owner));
  if (entityId) queryParams.set("entityId", String(entityId));
  if (fields) queryParams.set("fields", String(fields));

  const url = `${KANBAN_QUERY_KEY}?${queryParams.toString()}`;

  const { data, isPending, isError, error } = useGetQuery<KanbanResponse>(
    url,
    undefined,
    {
      enabled,
    }
  );

  return { data, isPending, isError, error };
};

export const useAddColumn = ({
  kanbanId,
  owner,
}: {
  kanbanId: string;
  owner?: string;
}) => {
  const {
    mutateAsync: addColumn,
    isPending,
    error,
  } = usePostMutation(`${KANBAN_QUERY_KEY}/${kanbanId}/column`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey.startsWith(`${KANBAN_QUERY_KEY}?owner=${owner}`);
        },
        exact: false,
      });
    },
  });

  return { addColumn, isPending, error };
};
export const useReorderColumn = ({
  kanbanId,
  owner,
}: {
  kanbanId: string;
  owner?: string;
}) => {
  const {
    mutateAsync: reorderColumn,
    isPending,
    error,
  } = usePatchMutation(`${KANBAN_QUERY_KEY}/reorder/column/${kanbanId}`, {
    // onSuccess: () => {
    //   queryClient.refetchQueries({
    //     predicate: (query) => {
    //       const queryKey = query.queryKey[0] as string;
    //       return queryKey.startsWith(`${KANBAN_QUERY_KEY}?owner=${owner}`);
    //     },
    //     exact: false,
    //   });
    // },
  });

  return { reorderColumn, isPending, error };
};
export const useUpdateColumn = ({
  kanbanId,
  columnId,
  owner,
}: {
  kanbanId: string;
  columnId: string;
  owner?: string;
}) => {
  const {
    mutateAsync: updateColumn,
    isPending,
    error,
  } = usePatchMutation(`${KANBAN_QUERY_KEY}/${kanbanId}/column/${columnId}`, {
    // onSuccess: () => {
    //   queryClient.refetchQueries({
    //     predicate: (query) => {
    //       const queryKey = query.queryKey[0] as string;
    //       return queryKey.startsWith(`${KANBAN_QUERY_KEY}?owner=${owner}`);
    //     },
    //     exact: false,
    //   });
    // },
  });

  return { updateColumn, isPending, error };
};

export const useDeleteColumn = ({
  kanbanId,
  columnId,
  owner,
}: {
  kanbanId: string;
  columnId: string;
  owner?: string;
}) => {
  const {
    mutateAsync: deleteColumn,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(
    `${KANBAN_QUERY_KEY}/${kanbanId}/column/${columnId}`,
    {
      // onSuccess: () => {
      //   queryClient.refetchQueries({
      //     predicate: (query) => {
      //       const queryKey = query.queryKey[0] as string;
      //       return queryKey.startsWith(`${KANBAN_QUERY_KEY}?owner=${owner}`);
      //     },
      //     exact: false,
      //   });
      // },
    }
  );

  return {
    deleteColumn,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
export const useReorderTask = ({ kanbanId }: { kanbanId: string }) => {
  const {
    mutateAsync: reorderTask,
    isPending,
    error,
  } = usePatchMutation(`${KANBAN_QUERY_KEY}/reorder/task/${kanbanId}`, {
    // onSuccess: () => {
    //   queryClient.refetchQueries({
    //     predicate: (query) => {
    //       const queryKey = query.queryKey[0] as string;
    //       return (
    //         queryKey === KANBAN_QUERY_KEY ||
    //         queryKey === `${KANBAN_QUERY_KEY}/${id}` ||
    //         queryKey.startsWith(`${KANBAN_QUERY_KEY}?`)
    //       );
    //     },
    //     exact: false,
    //   });
    // },
  });

  return { reorderTask, isPending, error };
};
