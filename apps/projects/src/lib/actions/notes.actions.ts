import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";
import { type NoteInputs } from "@/lib/schemas/notes.schema";
import { BaseResponse, Pagination } from "@/types/response.types";
import Note from "@/types/note.type";

const NOTES_QUERY_KEY = "/notes" as const;

interface NoteResponse extends BaseResponse<Note[]> {
  pagination: Pagination;
}

export const useNotes = function useNotes({
  page = 1,
  limit = 10,
  search,
  project,
  teamMember,
  job,
}: {
  page?: number;
  limit?: number;
  search?: string;
  project?: string;
  job?: string;
  teamMember?: any;
}) {
  const { useGetQuery } = useApi();

  const queryParams = new URLSearchParams();
  if (page) queryParams.set("page", String(page));
  if (limit) queryParams.set("limit", String(limit));
  if (search) queryParams.set("search", search);
  if (project) queryParams.set("project", project);
  if (job) queryParams.set("job", job);
  if (teamMember) queryParams.set("teamMember", teamMember);

  const queryKey =
    queryParams.toString().length > 0
      ? `${NOTES_QUERY_KEY}?${queryParams.toString()}`
      : NOTES_QUERY_KEY;

  const { data, isPending, isError, error } = useGetQuery<NoteResponse>(
    queryKey,
    undefined,
    {
      placeholderData: keepPreviousData,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      staleTime: 0,
    }
  );

  return { data, isPending, isError, error };
};

export const useNote = function useNote(id: string, enabled = true) {
  const { useGetQuery } = useApi();
  const { data, isPending, isError, error } = useGetQuery<Note>(
    `${NOTES_QUERY_KEY}/${id}`,
    undefined,
    { enabled }
  );

  return { data, isPending, isError, error };
};

export const useCreateNote = function useCreateNote() {
  const { usePostMutation } = useApi();
  const {
    mutateAsync: createNote,
    isPending,
    error,
  } = usePostMutation<Note, NoteInputs & { project?: string; job?: string }>(
    NOTES_QUERY_KEY,
    {
      onSuccess: () => {
        queryClient.refetchQueries({
          predicate: (query) => {
            const queryKey = query.queryKey[0] as string;
            return (
              queryKey === NOTES_QUERY_KEY ||
              queryKey.startsWith(`${NOTES_QUERY_KEY}?`)
            );
          },
          exact: false,
        });
      },
    }
  );

  return { createNote, isPending, error };
};

export const useUpdateNote = function useUpdateNote(id: string) {
  const { usePatchMutation } = useApi();
  const {
    mutateAsync: updateNote,
    isPending,
    error,
  } = usePatchMutation<
    Note,
    Partial<NoteInputs & { project?: string; job?: string }>
  >(`${NOTES_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === NOTES_QUERY_KEY ||
            queryKey === `${NOTES_QUERY_KEY}/${id}` ||
            queryKey.startsWith(`${NOTES_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { updateNote, isPending, error };
};

export const useDeleteNote = function useDeleteNote({ id }: { id: string }) {
  const { useDeleteMutation } = useApi();
  const {
    mutateAsync: deleteNote,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${NOTES_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === NOTES_QUERY_KEY ||
            queryKey.startsWith(`${NOTES_QUERY_KEY}?`)
          );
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
