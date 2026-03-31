import api from '../lib/api';
import showToast from '@rofodio/utils/show-toast';

export const uploadFiles = async (files: File[]) => {
  const formData = new FormData();

  Array.from(files).forEach(file => {
    formData.append('files', file);
  });

  try {
    const response = await api.post(`${import.meta.env.VITE_API_BASE_URL}/files/upload-file`, formData);
    return response.data;
  } catch (err: any) {
    showToast('Error uploading files', 'error');
    return err.response?.data || err.message;
  }
};
