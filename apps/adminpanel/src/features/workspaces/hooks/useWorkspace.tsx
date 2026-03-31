import { useQuery } from '@tanstack/react-query';
import { workspaceApi } from '../services/workspacesApi';

const useWorkspace = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['workspace', { id }],
    queryFn: () => workspaceApi.getWorkspaceById(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export default useWorkspace;
