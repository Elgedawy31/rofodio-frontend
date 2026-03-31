import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fileUploadApi,
  type FileUploadResponse,
} from "../services/fileUploadApi";
import showToast from "@rofodio/utils/show-toast";

interface UseUploadFileOptions {
  onSuccess?: (data: FileUploadResponse) => void;
  onError?: (error: any) => void;
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
}

const useUploadFile = (options: UseUploadFileOptions = {}) => {
  const {
    onSuccess,
    onError,
    showSuccessToast = true,
    showErrorToast = true,
  } = options;
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => fileUploadApi.uploadFile(file),
    onSuccess: (data) => {
      if (showSuccessToast) {
        showToast("File uploaded successfully!", "success");
      }

      // Invalidate any file-related queries if needed
      queryClient.invalidateQueries({ queryKey: ["files"] });

      // Call custom success handler if provided
      onSuccess?.(data);
    },
    onError: (error: any) => {
      console.error("File upload error:", error);

      if (showErrorToast) {
        const errorMessage =
          error?.response?.data?.error ||
          "Failed to upload file. Please try again.";
        showToast(errorMessage, "error");
      }

      // Call custom error handler if provided
      onError?.(error);
    },
  });
};

export default useUploadFile;
