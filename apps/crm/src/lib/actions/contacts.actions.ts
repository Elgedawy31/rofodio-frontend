import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "../react-query";
import Contact from "@/types/contact.type";
import { BaseResponse, Pagination } from "@/types/response.types";

interface ContactsResponse extends BaseResponse<Contact[]> {
  pagination: Pagination;
}

interface ContactResponse extends BaseResponse<Contact> {
  pagination: null;
}

const firstLvl = "/contacts";

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } =
  useApi();

const useGetContacts = ({
  filter,
  searchQuery,
  page,
  limit,
  sort,
}: {
  filter?: string;
  searchQuery?: string;
  page?: number;
  limit?: number;
  sort?: string;
}) => {
  const queryParams = new URLSearchParams();

  if (sort)
    queryParams.set("sort", sort === "asc" ? "createdAt" : "-createdAt");
  if (page) queryParams.set("page", String(page));
  if (limit) queryParams.set("limit", String(limit));
  if (filter) queryParams.set("type", filter);
  if (searchQuery) queryParams.set("q", searchQuery.replace(/\s/g, ""));

  const url =
    queryParams.toString().length > 0
      ? `${firstLvl}${searchQuery ? `/search` : ""}?${queryParams.toString()}`
      : `${firstLvl}`;

  const { data, isPending, isError, error, isSuccess } =
    useGetQuery<ContactsResponse>(url, undefined, {
      placeholderData: keepPreviousData,
    });
  return { data, isPending, isError, error, isSuccess };
};

const useGetContact = ({
  id,
  enabled = true,
}: {
  enabled?: boolean;
  id: string | undefined;
}) => {
  const { data, isPending, isError, error, isSuccess } =
    useGetQuery<ContactResponse>(`${firstLvl}/${id}`, undefined, {
      enabled,
    });
  return { data, isPending, isError, error, isSuccess };
};

const useAddContact = () => {
  const {
    mutateAsync: addContact,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePostMutation(`${firstLvl}`, {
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
    addContact,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

const useEditContact = ({ id }: { id: string }) => {
  const {
    mutateAsync: editContact,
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
    editContact,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
const useDeleteContact = ({
  id,
  isFiltered = false,
}: {
  id: string;
  isFiltered?: boolean;
}) => {
  const {
    mutateAsync: deleteContact,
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
    deleteContact,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

export {
  useGetContacts,
  useGetContact,
  useAddContact,
  useEditContact,
  useDeleteContact,
};
