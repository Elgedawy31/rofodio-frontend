import api from '@/shared/lib/api';
import type { ModeratorInfo, UsersResponse } from '../types';
import type { CreateUserFormData, EditUserFormData } from '../schemas';

const firstLvl = '/panel/moderators';
export const usersApi = {
  getUsers: async ({
    page = 1,
    limit = 10,
    q,
    status,
    role,
  }: {
    page?: number;
    limit?: number;
    q?: string;
    status?: string;
    role?: string;
  }): Promise<UsersResponse> => {
    const queryParams = new URLSearchParams();

    if (page) queryParams.set('page', String(page));
    if (limit) queryParams.set('limit', String(limit));
    if (q) queryParams.set('q', q);
    if (status) queryParams.set('status', status);
    if (role) queryParams.set('role', role);

    const url = queryParams.toString().length > 0 ? `${firstLvl}?${queryParams.toString()}` : `${firstLvl}`;

    const response = await api.get<UsersResponse>(url);
    return response.data;
  },

  getUserById: async (id: string): Promise<ModeratorInfo> => {
    const response = await api.get<ModeratorInfo>(`${firstLvl}/${id}`);
    return response.data;
  },

  createUser: async (userData: CreateUserFormData): Promise<ModeratorInfo> => {
    const response = await api.post<ModeratorInfo>(firstLvl, userData);
    return response.data;
  },

  updateUser: async (id: string, userData: Partial<EditUserFormData>): Promise<ModeratorInfo> => {
    const response = await api.patch<ModeratorInfo>(`${firstLvl}/${id}`, userData);
    return response.data;
  },
  changeStatus: async (id: string, status: string): Promise<ModeratorInfo> => {
    const response = await api.patch<ModeratorInfo>(`${firstLvl}/${id}/${status}`, status);
    return response.data;
  },
  deleteUser: async (id: string): Promise<void> => {
    await api.delete(`${firstLvl}/${id}`);
  },
};
