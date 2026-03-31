import { useApi } from "@/hooks/useApi";
import { queryClient } from "../react-query";
import Note from "@/types/note.type";
import { keepPreviousData } from "@tanstack/react-query";

interface NotesResponse {
  pagination: {
    currentPage: number;
    limit: number;
    totalDocs: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  count: number;
  data: Note[];
}

const firstLvl = "/notes";

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } =
  useApi();

const useGetNotes = ({
  page,
  limit,
  filter,
  searchQuery,
  owner,
  contact,
}: {
  page?: number;
  limit?: number;
  filter?: string;
  searchQuery?: string;
  owner?: string;
  contact?: string;
}) => {
  const queryParams = new URLSearchParams();

  if (page) queryParams.set("page", page.toString());
  if (limit) queryParams.set("limit", limit.toString());
  if (filter) queryParams.set("type", filter);
  if (searchQuery) queryParams.set("name", searchQuery);
  if (owner) queryParams.set("owner", owner);
  if (contact) queryParams.set("contact", contact);

  const url =
    queryParams.toString().length > 0
      ? `${firstLvl}?${queryParams.toString()}`
      : firstLvl;
  const { data, isPending, isError, error, isSuccess } =
    useGetQuery<NotesResponse>(url, undefined, {
      placeholderData: keepPreviousData,
    });
  return { data, isPending, isError, error, isSuccess };
};

const useGetNote = ({
  id,
  enabled = true,
}: {
  enabled?: boolean;
  id: string;
}) => {
  const { data, isPending, isError, error, isSuccess } = useGetQuery<Note>(
    `${firstLvl}/${id}`,
    undefined,
    {
      enabled,
    }
  );
  return { data, isPending, isError, error, isSuccess };
};

const useAddNote = () => {
  const {
    mutateAsync: addNote,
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
    addNote,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

const useEditNote = ({ id }: { id: string }) => {
  const {
    mutateAsync: editNote,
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
    editNote,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

const useDeleteNote = ({ id }: { id: string }) => {
  const {
    mutateAsync: deleteNote,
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
    deleteNote,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

export { useGetNotes, useGetNote, useAddNote, useEditNote, useDeleteNote };
