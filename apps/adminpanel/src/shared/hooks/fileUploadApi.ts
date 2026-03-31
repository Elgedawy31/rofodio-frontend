import { api } from '@/shared/lib';

export interface FileUploadResponse {
  name: string;
  size: string;
  url: string;
  uploadedAt: string;
}

export const fileUploadApi = {
  // Upload single or multiple files
  uploadFiles: async (files: File[]): Promise<FileUploadResponse[]> => {
    const formData = new FormData();

    // Append all files to the form data
    files.forEach(file => {
      formData.append('files', file);
    });

    const response = await api.post('/files/moderator/upload-file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  // Upload single file (convenience method)
  uploadFile: async (file: File): Promise<FileUploadResponse> => {
    const result = await fileUploadApi.uploadFiles([file]);
    return result[0];
  },
};
