import api from '@/shared/lib/api';
import type { Plan, PlanFormData, PlansRespose, WorkspacesByPlanIdResponse } from '../types/plan';

export const plansApi = {
  getPlans: async (params?: { page?: number; limit?: number }): Promise<PlansRespose> => {
    const response = await api.get('/panel/plans', { params });
    return response.data;
  },

  getPlanById: async (id: string): Promise<Plan | null> => {
    const response = await api.get<{ data: Plan }>(`/panel/plans/${id}`);
    return response.data.data;
  },

  createPlan: async (planData: PlanFormData): Promise<Plan> => {
    const response = await api.post<{ data: Plan }>('/panel/plans', planData);
    return response.data.data;
  },

  updatePlan: async (id: string, planData: PlanFormData): Promise<Plan> => {
    const response = await api.patch<{ data: Plan }>(`/panel/plans/${id}`, planData);
    return response.data.data;
  },

  deletePlan: async (id: string): Promise<void> => {
    await api.delete(`/panel/plans/${id}`);
  },

  updatePlanStatus: async (id: string, isActive: boolean): Promise<{ acknowledged: boolean; modifiedCount: number }> => {
    const response = await api.patch<{ acknowledged: boolean; modifiedCount: number }>(`/panel/plans/status/${id}`, { isActive });
    return response.data;
  },

  getWorkspacesByPlanId: async (planId: string): Promise<WorkspacesByPlanIdResponse> => {
    const response = await api.get('/panel/workspaces', { params: { planId } });
    return response.data;
  },
};
