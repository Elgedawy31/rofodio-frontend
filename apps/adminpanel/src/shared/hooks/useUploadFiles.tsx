import { useMutation } from '@tanstack/react-query';
import { fileUploadApi, type FileUploadResponse } from './fileUploadApi';
import showToast from '@rofodio/utils/show-toast';
import { queryClient } from '@/shared/lib';

interface UseUploadFilesOptions {
  onSuccess?: (data: FileUploadResponse[]) => void;
  onError?: (error: any) => void;
  showSuccessToast?: boolean;
  showErrorToast?: boolean;
}

const useUploadFiles = (options: UseUploadFilesOptions = {}) => {
  const { onSuccess, onError, showSuccessToast = true, showErrorToast = true } = options;

  return useMutation({
    mutationFn: (files: File[]) => fileUploadApi.uploadFiles(files),
    onSuccess: data => {
      if (showSuccessToast) {
        const message = data.length === 1 ? 'File uploaded successfully!' : `${data.length} files uploaded successfully!`;
        showToast(message, 'success');
      }

      // Invalidate any file-related queries if needed
      queryClient.invalidateQueries({ queryKey: ['files'] });

      // Call custom success handler if provided
      onSuccess?.(data);
    },
    onError: (error: any) => {
      console.error('File upload error:', error);

      if (showErrorToast) {
        const errorMessage = error?.response?.data?.error || 'Failed to upload files. Please try again.';
        showToast(errorMessage, 'error');
      }

      // Call custom error handler if provided
      onError?.(error);
    },
  });
};

export default useUploadFiles;
