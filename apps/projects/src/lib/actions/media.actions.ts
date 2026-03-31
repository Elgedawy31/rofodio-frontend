import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";

import { queryClient } from "../react-query";
import Media from "@/types/media.type";

interface mediaResponse {
  url: string;
}

interface MediaResponse {
  data: Media[];
  success: boolean;
  message: string;
  currentPage: number;
  totalPages: number;
  totalImages: number;
  imagesCount: number;
}
export interface MediaInputs {
  images: File[];
  titles: string[];
  descriptions: string[];
}

const { useGetQuery, usePostMutation, useDeleteMutation } = useApi();

const getMedia = ({ limit, page }: { limit: number; page: number }) => {
  const { data, isPending, isError, error, isSuccess } =
    useGetQuery<MediaResponse>(
      `/media?limit=${limit}&page=${page}`,
      undefined,
      {
        placeholderData: keepPreviousData,
      }
    );
  return { data, isPending, isError, error, isSuccess };
};

const getSingleMedia = ({
  enabled = true,
  id,
}: {
  enabled?: boolean;
  id: string;
}) => {
  const { data, isPending, isError, error, isSuccess } = useGetQuery<Media>(
    `/media/getOne?url=${id}`,
    undefined,
    { enabled }
  );
  return { data, isPending, isError, error, isSuccess };
};

const addMultipleMedia = () => {
  const {
    mutateAsync: addMedia,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePostMutation<MediaResponse, MediaInputs>("/media/multi", {
    onSuccess: () => {
      // queryClient.invalidateQueries({
      //   queryKey: [`/media?limit=${limit}&page=${page}`],
      // });
      queryClient.refetchQueries({
        predicate: (query) =>
          (query.queryKey[0] as string).startsWith("/media?limit"),
        exact: false,
      });
    },
  });
  return {
    addMedia,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
const deleteMultipleMedia = () => {
  const {
    mutateAsync: deleteMedia,
    data,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation("/media", {
    onSuccess: () => {
      // queryClient.invalidateQueries("/media?limit");
      // queryClient.invalidateQueries({
      //   queryKey: [`/media?limit=${limit}&page=${page}`],
      // });
      queryClient.refetchQueries({
        predicate: (query) =>
          (query.queryKey[0] as string).startsWith("/media?limit"),
        exact: false,
      });
    },
  });
  return {
    data,
    deleteMedia,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
const getFile = () => {
  const { data, isPending, isError, error, isSuccess } =
    useGetQuery<mediaResponse>("/media");
  return { data, isPending, isError, error, isSuccess };
};
const addFileMutation = () => {
  const {
    mutateAsync: addFile,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePostMutation("/media");
  return { addFile, isPending, error, isError, isSuccess };
};

export {
  getFile,
  addFileMutation,
  getMedia,
  getSingleMedia,
  addMultipleMedia,
  deleteMultipleMedia,
};
