import { useQuery } from '@tanstack/react-query';
import { workspaceApi } from '../services/workspacesApi';

interface UseWorkspacesParams {
  page?: number;
  limit?: number;
  q?: string;
  status?: 'active' | 'inactive';
}

const useWorkspaces = (params?: UseWorkspacesParams) => {
  return useQuery({
    queryKey: ['workspaces', params],
    queryFn: () => workspaceApi.getWorkspaces(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export default useWorkspaces;
