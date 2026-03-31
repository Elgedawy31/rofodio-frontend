import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";
import { BaseResponse, Pagination } from "@/types/response.types";
import {
  KanbanTemplate,
  CreateKanbanTemplateInput,
  UpdateKanbanTemplateInput,
  CreateColumnInput,
  UpdateColumnInput,
  ReorderColumnsInput,
  KanbanTemplateFilters,
} from "@/types/kanbanTemplate.type";

const KANBANTEMPLATE_QUERY_KEY = "/kanban-templates" as const;

interface KanbanTemplateListResponse extends BaseResponse<KanbanTemplate[]> {
  pagination: Pagination;
}

interface KanbanTemplateResponse extends BaseResponse<KanbanTemplate> {}

// Main template CRUD operations
export const useKanbanTemplates = function useKanbanTemplates({
  page = 1,
  limit = 10,
  search,
  isDefault,
  workspace,
}: KanbanTemplateFilters = {}) {
  const { useGetQuery } = useApi();

  const queryParams = new URLSearchParams();
  if (page) queryParams.set("page", String(page));
  if (limit) queryParams.set("limit", String(limit));
  if (search) queryParams.set("q", search);
  if (isDefault !== undefined) queryParams.set("isDefault", String(isDefault));
  if (workspace) queryParams.set("workspace", workspace);

  const queryKey =
    queryParams.toString().length > 0
      ? `${KANBANTEMPLATE_QUERY_KEY}?${queryParams.toString()}`
      : KANBANTEMPLATE_QUERY_KEY;

  const { data, isPending, isError, error } = useGetQuery<KanbanTemplateListResponse>(queryKey, undefined, {
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
    staleTime: 0,
  });

  return { data, isPending, isError, error };
};

export const useKanbanTemplateDetails = function useKanbanTemplateDetails(id: string, enabled = true) {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<KanbanTemplateResponse>(
    `${KANBANTEMPLATE_QUERY_KEY}/${id}`,
    undefined,
    {
      enabled,
    }
  );

  return { data: data?.data, isPending, isError, error };
};

export const useCreateKanbanTemplate = function useCreateKanbanTemplate() {
  const { usePostMutation } = useApi();
  const {
    mutateAsync: createKanbanTemplate,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePostMutation<KanbanTemplate, CreateKanbanTemplateInput>(KANBANTEMPLATE_QUERY_KEY, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === KANBANTEMPLATE_QUERY_KEY || queryKey.startsWith(`${KANBANTEMPLATE_QUERY_KEY}?`);
        },
        exact: false,
      });
    },
  });

  return { createKanbanTemplate, isPending, error, isError, isSuccess };
};

export const useUpdateKanbanTemplate = function useUpdateKanbanTemplate(id: string) {
  const { usePatchMutation } = useApi();
  const {
    mutateAsync: updateKanbanTemplate,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePatchMutation<KanbanTemplate, UpdateKanbanTemplateInput>(`${KANBANTEMPLATE_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === KANBANTEMPLATE_QUERY_KEY ||
            queryKey === `${KANBANTEMPLATE_QUERY_KEY}/${id}` ||
            queryKey.startsWith(`${KANBANTEMPLATE_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { updateKanbanTemplate, isPending, error, isError, isSuccess };
};

export const useDeleteKanbanTemplate = function useDeleteKanbanTemplate(id: string) {
  const { useDeleteMutation } = useApi();
  const {
    mutateAsync: deleteKanbanTemplate,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${KANBANTEMPLATE_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === KANBANTEMPLATE_QUERY_KEY || queryKey.startsWith(`${KANBANTEMPLATE_QUERY_KEY}?`);
        },
        exact: false,
      });
    },
  });

  return {
    deleteKanbanTemplate,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

// Column management operations
export const useCreateTemplateColumn = function useCreateTemplateColumn(templateId: string) {
  const { usePostMutation } = useApi();
  const {
    mutateAsync: createColumn,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePostMutation<KanbanTemplate, CreateColumnInput>(`${KANBANTEMPLATE_QUERY_KEY}/${templateId}/columns`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === KANBANTEMPLATE_QUERY_KEY ||
            queryKey === `${KANBANTEMPLATE_QUERY_KEY}/${templateId}` ||
            queryKey.startsWith(`${KANBANTEMPLATE_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { createColumn, isPending, error, isError, isSuccess };
};

export const useUpdateTemplateColumn = function useUpdateTemplateColumn(templateId: string, columnId: string) {
  const { usePatchMutation } = useApi();
  const {
    mutateAsync: updateColumn,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePatchMutation<KanbanTemplate, UpdateColumnInput>(
    `${KANBANTEMPLATE_QUERY_KEY}/${templateId}/columns/${columnId}`,
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          predicate: (query) => {
            const queryKey = query.queryKey[0] as string;
            return (
              queryKey === KANBANTEMPLATE_QUERY_KEY ||
              queryKey === `${KANBANTEMPLATE_QUERY_KEY}/${templateId}` ||
              queryKey.startsWith(`${KANBANTEMPLATE_QUERY_KEY}?`)
            );
          },
          exact: false,
        });
      },
    }
  );

  return { updateColumn, isPending, error, isError, isSuccess };
};

export const useDeleteTemplateColumn = function useDeleteTemplateColumn(templateId: string, columnId: string) {
  const { useDeleteMutation } = useApi();
  const {
    mutateAsync: deleteColumn,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<KanbanTemplate>(`${KANBANTEMPLATE_QUERY_KEY}/${templateId}/columns/${columnId}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === KANBANTEMPLATE_QUERY_KEY ||
            queryKey === `${KANBANTEMPLATE_QUERY_KEY}/${templateId}` ||
            queryKey.startsWith(`${KANBANTEMPLATE_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { deleteColumn, isPending, error, isError, isSuccess };
};

export const useReorderTemplateColumns = function useReorderTemplateColumns(templateId: string) {
  const { usePatchMutation } = useApi();
  const {
    mutateAsync: reorderColumns,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePatchMutation<KanbanTemplate, ReorderColumnsInput>(
    `${KANBANTEMPLATE_QUERY_KEY}/${templateId}/columns/reorder`,
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          predicate: (query) => {
            const queryKey = query.queryKey[0] as string;
            return (
              queryKey === KANBANTEMPLATE_QUERY_KEY ||
              queryKey === `${KANBANTEMPLATE_QUERY_KEY}/${templateId}` ||
              queryKey.startsWith(`${KANBANTEMPLATE_QUERY_KEY}?`)
            );
          },
          exact: false,
        });
      },
    }
  );

  return { reorderColumns, isPending, error, isError, isSuccess };
};

// Convenience hooks
export const useSetDefaultTemplate = function useSetDefaultTemplate(id: string) {
  const { updateKanbanTemplate, isPending, error, isError, isSuccess } = useUpdateKanbanTemplate(id);

  const setAsDefault = async () => {
    return updateKanbanTemplate({ isDefault: true });
  };

  return { setAsDefault, isPending, error, isError, isSuccess };
};

export const useDuplicateTemplate = function useDuplicateTemplate() {
  const { createKanbanTemplate, isPending, error, isError, isSuccess } = useCreateKanbanTemplate();

  const duplicateTemplate = async (template: KanbanTemplate, newTitle?: string) => {
    const duplicatedTemplate: CreateKanbanTemplateInput = {
      title: newTitle || `${template.title} (Copy)`,
      description: template.description,
      columns: template.columns.map(({ _id, ...column }) => column),
      isDefault: false, // Duplicated templates should not be default
    };

    return createKanbanTemplate(duplicatedTemplate);
  };

  return { duplicateTemplate, isPending, error, isError, isSuccess };
};

// Hook for getting default template
export const useDefaultKanbanTemplate = function useDefaultKanbanTemplate(workspace?: string) {
  const { data, isPending, isError, error } = useKanbanTemplates({
    isDefault: true,
    workspace,
    limit: 1,
  });

  const defaultTemplate = data?.data?.[0] || null;

  return { defaultTemplate, isPending, isError, error };
};

// Hook for bulk operations (if needed)
export const useBulkDeleteKanbanTemplates = function useBulkDeleteKanbanTemplates() {
  const { useDeleteMutation } = useApi();
  const {
    mutateAsync: bulkDeleteTemplates,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void, { ids: string[] }>(`${KANBANTEMPLATE_QUERY_KEY}/bulk`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === KANBANTEMPLATE_QUERY_KEY || queryKey.startsWith(`${KANBANTEMPLATE_QUERY_KEY}?`);
        },
        exact: false,
      });
    },
  });

  return {
    bulkDeleteTemplates,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

export const useKanbanTemplate = useKanbanTemplates;
