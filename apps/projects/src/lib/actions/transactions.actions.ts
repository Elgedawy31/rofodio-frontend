import { useApi } from "@/hooks/useApi";
import { queryClient } from "../react-query";
import { BaseResponse, Pagination } from "@/types/response.types";
import Transaction from "@/types/transaction.type";
import { keepPreviousData } from "@tanstack/react-query";

interface TransactionsResponse extends BaseResponse<Transaction[]> {
  pagination: Pagination;
}

interface TransactionResponse extends BaseResponse<Transaction> {
  pagination: null;
}

const firstLvl = "/transactions";

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } =
  useApi();

const useGetTransactions = ({
  filter,
  searchQuery,
  page,
  limit,
  job,
  project,
}: {
  filter?: string;
  searchQuery?: string;
  page?: number;
  limit?: number;
  job?: string;
  project?: string;
}) => {
  const queryParams = new URLSearchParams();

  if (page) queryParams.set("page", String(page));
  if (limit) queryParams.set("limit", String(limit));
  if (filter) queryParams.set("type", filter);
  if (job) queryParams.set("job", job);
  if (project) queryParams.set("project", project);
  if (searchQuery) queryParams.set("q", searchQuery);

  const url =
    queryParams.toString().length > 0
      ? `${firstLvl}${searchQuery ? `/search` : ""}?${queryParams.toString()}`
      : `${firstLvl}`;
  // console.log(url);
  const { data, isPending, isError, error, isSuccess } =
    useGetQuery<TransactionsResponse>(url, undefined, {
      placeholderData: keepPreviousData,
    });
  return { data, isPending, isError, error, isSuccess };
};

const useGetTransaction = ({
  id,
  enabled = true,
}: {
  enabled?: boolean;
  id: string;
}) => {
  const { data, isPending, isError, error, isSuccess } =
    useGetQuery<TransactionResponse>(`${firstLvl}/${id}`, undefined, {
      enabled,
    });
  return { data, isPending, isError, error, isSuccess };
};

const useAddTransaction = ({
  projectId,
  jobId,
}: {
  projectId?: string;
  jobId?: string;
}) => {
  const {
    mutateAsync: addTransaction,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePostMutation(`${firstLvl}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === firstLvl ||
            queryKey === `/projects/${projectId}` ||
            queryKey === `/jobs/${jobId}` ||
            queryKey.startsWith(`${firstLvl}?`)
          );
        },
        exact: false,
      });
      // queryClient.refetchQueries({
      //   predicate: (query) =>
      //     (query.queryKey[0] as string).startsWith(firstLvl),
      //   exact: false,
      // });
      // queryClient.refetchQueries({
      //   predicate: (query) =>
      //     (query.queryKey[0] as string).startsWith(`/projects/${projectId}`),
      //   exact: false,
      // });
      // queryClient.refetchQueries({
      //   predicate: (query) =>
      //     (query.queryKey[0] as string).startsWith(`/jobs/${jobId}`),
      //   exact: false,
      // });
    },
  });
  return {
    addTransaction,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

const useEditTransaction = ({ id }: { id: string }) => {
  const {
    mutateAsync: editTransaction,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePatchMutation(`${firstLvl}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) =>
          (query.queryKey[0] as string).startsWith("/Transactions"),
        exact: false,
      });
    },
  });
  return {
    editTransaction,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
const useDeleteTransaction = ({
  id,
  isFiltered = false,
}: {
  id: string;
  isFiltered?: boolean;
}) => {
  const {
    mutateAsync: deleteTransaction,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation(`${firstLvl}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) =>
          (query.queryKey[0] as string).startsWith(
            `${isFiltered ? "/Transactions?" : "/Transactions"}`
          ),
        exact: false,
      });
    },
  });
  return {
    deleteTransaction,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

export {
  useGetTransactions,
  useGetTransaction,
  useAddTransaction,
  useEditTransaction,
  useDeleteTransaction,
};
