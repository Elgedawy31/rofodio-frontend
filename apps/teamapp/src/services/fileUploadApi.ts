import axios from "axios";
import Cookies from "js-cookie";

export interface FileUploadResponse {
  name: string;
  size: string;
  url: string;
  uploadedAt: string;
}

const getAuthHeaders = () => {
  const token = Cookies.get("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  };
};

export const fileUploadApi = {
  // Upload single or multiple files
  uploadFiles: async (files: File[]): Promise<FileUploadResponse[]> => {
    const formData = new FormData();

    // Append all files to the form data
    files.forEach((file) => {
      formData.append("files", file);
    });

    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/files/upload-file`,
      formData,
      getAuthHeaders()
    );

    return response.data;
  },

  // Upload single file (convenience method)
  uploadFile: async (file: File): Promise<FileUploadResponse> => {
    const result = await fileUploadApi.uploadFiles([file]);
    return result[0];
  },
};
