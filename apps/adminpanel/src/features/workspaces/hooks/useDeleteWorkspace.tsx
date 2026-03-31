import { useMutation } from '@tanstack/react-query';
import { workspaceApi } from '../services/workspacesApi';
import showToast from '@rofodio/utils/show-toast';
import { queryClient } from '@/shared/lib';
import { useNavigate } from 'react-router-dom';

const useDeleteWorkspace = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (workspaceId: string) => workspaceApi.deleteWorkspace(workspaceId),
    onSuccess: () => {
      showToast('Workspace deleted successfully!', 'success');
      // Invalidate workspaces list to refresh the data
      queryClient.invalidateQueries({ queryKey: ['workspaces'] });
      // Navigate back to workspaces list
      navigate('/workspaces');
    },
    onError: (error: any) => {
      console.error('Delete workspace error:', error);
      const errorMessage = error?.response?.data?.error || 'Failed to delete workspace. Please try again.';
      showToast(errorMessage, 'error');
    },
  });
};

export default useDeleteWorkspace;
