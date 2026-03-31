import api from '@/shared/lib/api';

// Example API utility functions that use the centralized API configuration
// All these functions will automatically include the Authorization header if a token exists

export const authApi = {
  // Login - sets token in cookie
  login: async (credentials: { email: string; password: string }) => {
    const response = await api.post('/auth/login', credentials);
    // Token will be automatically set in cookie by the backend
    return response.data;
  },

  // Logout - clears token
  logout: async () => {
    await api.post('/auth/logout');
    // Clear token from cookie
    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
  },

  // Get current user profile
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  // Refresh token
  refreshToken: async () => {
    const response = await api.post('/auth/refresh');
    return response.data;
  },
};

export const settingsApi = {
  // Get app settings
  getSettings: async () => {
    const response = await api.get('/settings');
    return response.data;
  },

  // Update settings
  updateSettings: async (settings: Record<string, any>) => {
    const response = await api.put('/settings', settings);
    return response.data;
  },
};

export const uploadApi = {
  // Upload file
  uploadFile: async (file: File, folder = 'uploads') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);

    const response = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

// Example of a generic API utility
export const createApiService = <T>(endpoint: string) => ({
  getAll: async (): Promise<T[]> => {
    const response = await api.get<T[]>(endpoint);
    return response.data;
  },

  getById: async (id: string | number): Promise<T> => {
    const response = await api.get<T>(`${endpoint}/${id}`);
    return response.data;
  },

  create: async (data: Omit<T, 'id'>): Promise<T> => {
    const response = await api.post<T>(endpoint, data);
    return response.data;
  },

  update: async (id: string | number, data: Partial<T>): Promise<T> => {
    const response = await api.put<T>(`${endpoint}/${id}`, data);
    return response.data;
  },

  delete: async (id: string | number): Promise<void> => {
    await api.delete(`${endpoint}/${id}`);
  },
});
