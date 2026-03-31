import { useMutation } from '@tanstack/react-query';
import { workspaceApi } from '../services/workspacesApi';
import showToast from '@rofodio/utils/show-toast';
import { queryClient } from '@/shared/lib';
import { useNavigate } from 'react-router-dom';

const useCreateWorkspace = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: any) => workspaceApi.createWorkspace(data),
    onSuccess: data => {
      showToast('Workspace created successfully!', 'success');
      // Invalidate workspaces list to refresh the data
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      // Navigate to workspace details or workspaces list
      navigate(`/workspaces/${data.id}`);
    },
    onError: (error: any) => {
      console.error('Create workspace error:', error);
      const errorMessage = error?.response?.data?.error || 'Failed to create workspace. Please try again.';
      showToast(errorMessage, 'error');
    },
  });
};

export default useCreateWorkspace;
