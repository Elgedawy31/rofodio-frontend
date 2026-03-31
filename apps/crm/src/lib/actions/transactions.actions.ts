import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "../react-query";
import { BaseResponse, Pagination } from "@/types/response.types";
import Transaction from "@/types/transaction.type";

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
}: {
  filter?: string;
  searchQuery?: string;
  page?: number;
  limit?: number;
}) => {
  const queryParams = new URLSearchParams();

  if (page) queryParams.set("page", String(page));
  if (limit) queryParams.set("limit", String(limit));
  if (filter) queryParams.set("type", filter);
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

const useAddTransaction = ({ owner }: { owner?: string }) => {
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
          return queryKey === firstLvl || queryKey.startsWith(`${firstLvl}?`) || queryKey ===
            "/contacts" ||
            queryKey === `/contacts/${owner}` ||
            queryKey.startsWith(`/contacts?`);
        },
        exact: false,
      });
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
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === firstLvl ||
            queryKey === `${firstLvl}/${id}` ||
            queryKey.startsWith(`${firstLvl}?`)
          );
        },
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
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === firstLvl || queryKey.startsWith(`${firstLvl}?`);
        },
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
