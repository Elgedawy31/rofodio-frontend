import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";

interface ScriptResponse {
  data: Script[];
  success: boolean;
  message: string;
  currentPage: number;
  totalPages: number;
  totalScripts: number;
  scriptsCount: number;
}

interface Script {
  id: string;
  name: string;
  content: string;
  type?: string;
  createdAt: string;
  updatedAt: string;
}

interface ScriptInput {
  name: string;
  content: string;
  type?: string;
}

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } =
  useApi();

const getScripts = ({ limit, page }: { limit: number; page: number }) => {
  const { data, isPending, isError, error, isSuccess } =
    useGetQuery<ScriptResponse>(
      `/scripts?limit=${limit}&page=${page}`,
      undefined,
      {
        placeholderData: keepPreviousData,
      }
    );
  return { data, isPending, isError, error, isSuccess };
};

const addScript = () => {
  const {
    mutateAsync: addScript,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePostMutation<Script, ScriptInput>("/scripts", {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === "/scripts" || queryKey.startsWith("/scripts?");
        },
        exact: false,
      });
    },
  });
  return {
    addScript,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

const updateScript = (id: string) => {
  const {
    mutateAsync: updateScript,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePatchMutation<Script, ScriptInput>(`/scripts/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === "/scripts" || queryKey.startsWith(`/scripts?`);
        },
        exact: false,
      });
    },
  });
  return {
    updateScript,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

const deleteScript = () => {
  const {
    mutateAsync: deleteScript,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation("/scripts", {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === "/scripts" || queryKey.startsWith(`/scripts?`);
        },
        exact: false,
      });
    },
  });
  return {
    deleteScript,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

export {
  getScripts,
  addScript,
  updateScript,
  deleteScript,
  type Script,
  type ScriptInput,
  type ScriptResponse,
};
