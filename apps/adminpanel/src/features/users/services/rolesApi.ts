import api from '@/shared/lib/api';
import type { Role, RolesResponse } from '../types';
import type { EditRoleFormData, RoleFormData } from '../schemas';

export const rolesApi = {
  getRoles: async ({ page = 1, limit = 10, q, loc }: { page?: number; limit?: number; q?: string; loc?: string } = {}): Promise<RolesResponse> => {
    const queryParams = new URLSearchParams();

    if (page) queryParams.set('page', String(page));
    if (limit) queryParams.set('limit', String(limit));
    if (q) queryParams.set('q', q);
    if (loc) queryParams.set('loc', loc);

    const url = queryParams.toString().length > 0 ? `/panel/roles?${queryParams.toString()}` : `/panel/roles`;
    const response = await api.get<RolesResponse>(url);
    return response.data;
  },

  getRoleById: async (id: string): Promise<Role | null> => {
    const response = await api.get<Role>(`/panel/roles/${id}`);
    return response.data;
  },

  createRole: async (roleData: RoleFormData): Promise<Role> => {
    const response = await api.post<Role>('/panel/roles', roleData);
    return response.data;
  },

  updateRole: async (id: string, roleData: EditRoleFormData): Promise<Role> => {
    const response = await api.patch<Role>(`/panel/roles/${id}`, roleData);
    return response.data;
  },

  deleteRole: async (id: string): Promise<void> => {
    await api.delete(`/panel/roles/${id}`);
  },
  assignRole: async (id: string, moderatorIds: string[]): Promise<void> => {
    await api.patch(`/panel/roles/${id}/assign`, { moderatorIds });
  },
};
