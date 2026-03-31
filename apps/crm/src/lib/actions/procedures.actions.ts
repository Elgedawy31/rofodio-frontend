import { type ProcedureSchema } from "../schemas/procedure.schema";
import { ProcedureResponse, type ProceduresResponse } from "@/types/procedure.types";
import { useApi } from "@/hooks/useApi";
import { keepPreviousData } from "@tanstack/react-query";
import { queryClient } from "../react-query";

const firstLvl = "/procedures";

export const useProcedures = ({ page = 1, limit = 10, search }: { page?: number; limit?: number; search?: string }) => {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<ProceduresResponse>(
    `${firstLvl}?page=${page}&limit=${limit}${search ? `&search=${search}` : ""}`,
    undefined,
    {
      placeholderData: keepPreviousData,
    }
  );

  return { data, isPending, isError, error };
};

export const useCreateProcedure = () => {
  const { usePostMutation } = useApi();
  const {
    mutateAsync: createProcedure,
    isPending,
    error,
  } = usePostMutation<ProcedureResponse, ProcedureSchema>(firstLvl, {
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

  return { createProcedure, isPending, error };
};

export const useGetProcedureById = (id: string, enabled = true) => {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<ProcedureResponse>(`${firstLvl}/${id}`, undefined, {
    enabled,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
    refetchOnWindowFocus: false,
  });

  return { data, isPending, isError, error };
};

export const useUpdateProcedure = (id: string) => {
  const { usePatchMutation } = useApi();
  const {
    mutateAsync: updateProcedure,
    isPending,
    error,
  } = usePatchMutation<ProcedureResponse, Partial<ProcedureSchema>>(`${firstLvl}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === firstLvl || queryKey === `${firstLvl}/${id}` || queryKey.startsWith(`${firstLvl}?`);
        },
        exact: false,
      });
    },
  });

  return { updateProcedure, isPending, error };
};

export const useDeleteProcedure = ({ id }: { id: string | undefined }) => {
  const { useDeleteMutation } = useApi();
  const {
    mutateAsync: deleteProcedure,
    isPending,
    error,
  } = useDeleteMutation<ProcedureResponse>(`${firstLvl}/${id}`, {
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

  return { deleteProcedure, isPending, error };
};

export const useProcedure = (id: string, enabled = true) => {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<ProcedureResponse>(`${firstLvl}/${id}`, undefined, {
    enabled,
  });

  return { data, isPending, isError, error };
};

export const useToggleProcedureStatus = (id: string) => {
  const { usePatchMutation } = useApi();
  const {
    mutateAsync: toggleProcedureStatus,
    isPending,
    error,
  } = usePatchMutation<ProcedureResponse, { isActive: boolean }>(`${firstLvl}/${id}/status`, {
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

  return { toggleProcedureStatus, isPending, error };
};

export const useDuplicateProcedure = (id: string) => {
  const { usePostMutation } = useApi();
  const {
    mutateAsync: duplicateProcedure,
    isPending,
    error,
  } = usePostMutation<ProcedureResponse, unknown>(`${firstLvl}/${id}/duplicate`, {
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

  return { duplicateProcedure, isPending, error };
};

export const useExecuteProcedure = (id: string) => {
  const { usePostMutation } = useApi();
  const {
    mutateAsync: executeProcedure,
    isPending,
    error,
  } = usePostMutation<ProcedureResponse, Record<string, unknown>>(`${firstLvl}/${id}/execute`, {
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

  return { executeProcedure, isPending, error };
};

export const useValidateProcedure = () => {
  const { usePostMutation } = useApi();
  const {
    mutateAsync: validateProcedure,
    isPending,
    error,
  } = usePostMutation<ProcedureResponse, ProcedureSchema>(`${firstLvl}/validate`, {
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

  return { validateProcedure, isPending, error };
};

export const useProcedureHistory = (
  id: string,
  params?: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
    status?: "success" | "error" | "pending";
    [key: string]: string | number | undefined;
  }
) => {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<ProcedureResponse>(
    `${firstLvl}/${id}/history?${
      params
        ? Object.keys(params)
            .map((key) => `${key}=${params[key]}`)
            .join("&")
        : ""
    }`,
    undefined,
    {
      placeholderData: keepPreviousData,
    }
  );

  return { data, isPending, isError, error };
};

export const useProcedureStats = (
  id: string,
  params?: {
    startDate?: string;
    endDate?: string;
    [key: string]: string | undefined;
  }
) => {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<ProcedureResponse>(
    `${firstLvl}/${id}/stats?${
      params
        ? Object.keys(params)
            .map((key) => `${key}=${params[key]}`)
            .join("&")
        : ""
    }`,
    undefined,
    {
      placeholderData: keepPreviousData,
    }
  );

  return { data, isPending, isError, error };
};

export const useProcedureCategories = () => {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<ProcedureResponse>(`${firstLvl}/categories`, undefined, {
    placeholderData: keepPreviousData,
  });

  return { data, isPending, isError, error };
};

export const useProcedureEvents = () => {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<ProcedureResponse>(`{firstLvl}/events`, undefined, {
    placeholderData: keepPreviousData,
  });

  return { data, isPending, isError, error };
};

export const useProcedureCommands = () => {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<ProcedureResponse>(`${firstLvl}/commands`, undefined, {
    placeholderData: keepPreviousData,
  });

  return { data, isPending, isError, error };
};
