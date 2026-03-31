import { useApi } from "@/hooks/useApi";
import { queryClient } from "../react-query";

// Base interface for common response properties
interface BaseResponse {
  message: string;
  status: number;
  error: boolean;
}

// Interface for a single file's metadata
interface FileMetadata {
  url: string;
  size: number;
  name?: string;
  title?: string;
  type: string;
}

// Response for uploading a single media file
interface UploadMediaResponse extends BaseResponse {
  data: FileMetadata & { name: string };
}

// Response for uploading a single document
interface UploadDocumentResponse extends BaseResponse {
  data: FileMetadata & { title: string };
}

// Response for uploading multiple documents
interface UploadMultiDocumentsResponse extends BaseResponse {
  data: (FileMetadata & { title: string })[];
}

const { usePostMutation } = useApi();

const UPLOAD_QUERY_KEY = "/upload" as const;

export const useUploadMedia = () => {
  const {
    mutateAsync: uploadMedia,
    isPending,
    error,
  } = usePostMutation<UploadMediaResponse, FormData>(
    `${UPLOAD_QUERY_KEY}/media`,
    {
      onSuccess: () => {
        queryClient.invalidateQueries({
          predicate: (query) =>
            (query.queryKey[0] as string).startsWith(UPLOAD_QUERY_KEY),
        });
      },
    }
  );

  return { uploadMedia, isPending, error };
};

export const useUploadDocument = () => {
  const {
    mutateAsync: uploadDocument,
    isPending,
    error,
  } = usePostMutation<UploadDocumentResponse, FormData>(
    `${UPLOAD_QUERY_KEY}/document`,
    {
      onSuccess: () => {
        queryClient.invalidateQueries({
          predicate: (query) =>
            (query.queryKey[0] as string).startsWith(UPLOAD_QUERY_KEY),
        });
      },
    }
  );

  return { uploadDocument, isPending, error };
};
export const useUploadMultiDocuments = () => {
  const {
    mutateAsync: uploadDocuments,
    isPending,
    error,
  } = usePostMutation<UploadMultiDocumentsResponse, FormData>(
    `${UPLOAD_QUERY_KEY}/document/bulk`,
    {
      onSuccess: () => {
        queryClient.invalidateQueries({
          predicate: (query) =>
            (query.queryKey[0] as string).startsWith(UPLOAD_QUERY_KEY),
        });
      },
    }
  );

  return { uploadDocuments, isPending, error };
};

export type { UploadMediaResponse, UploadDocumentResponse, FileMetadata };
