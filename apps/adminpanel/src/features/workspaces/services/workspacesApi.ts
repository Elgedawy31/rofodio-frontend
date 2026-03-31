import { api } from '@/shared/lib';
import type { CreateWorkspaceFormData } from '../schemas/workspace-schemas';
import type { Workspace, WorkspaceListResponse } from '../types/workspace';

export const workspaceApi = {
  // Create a new workspace
  createWorkspace: async (data: any): Promise<Workspace> => {
    const response = await api.post('/panel/workspaces', data, {});
    return response.data;
  },

  // Get all workspaces
  getWorkspaces: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: 'active' | 'inactive';
  }): Promise<WorkspaceListResponse> => {
    const response = await api.get('/panel/workspaces', { params });
    return response.data;
  },

  // Get workspace by ID
  getWorkspaceById: async (id: string): Promise<Workspace> => {
    const response = await api.get(`/panel/workspaces/${id}`);
    return response.data;
  },

  updateWorkspace: async (id: string, data: Partial<CreateWorkspaceFormData>): Promise<Workspace> => {
    const response = await api.patch(`/panel/workspaces/${id}`, data);
    return response.data;
  },

  deleteWorkspace: async (id: string): Promise<void> => {
    await api.delete(`/panel/workspaces/${id}`);
  },

  // Toggle workspace status
  toggleWorkspaceStatus: async (id: string): Promise<Workspace> => {
    const response = await api.patch(`/workspaces/${id}/toggle-status`);
    return response.data;
  },
};
