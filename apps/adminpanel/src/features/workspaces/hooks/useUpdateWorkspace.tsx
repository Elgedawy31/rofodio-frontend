import showToast from '@rofodio/utils/show-toast';
import { updateItemInCache } from '@/shared/utils/updateItemInCache';
import { useMutation } from '@tanstack/react-query';
import type { CreateWorkspaceFormData } from '../schemas/workspace-schemas';
import { workspaceApi } from '../services/workspacesApi';
import { useNavigate } from 'react-router-dom';
import { queryClient } from '@/shared/lib';

const useUpdateWorkspace = (workspaceId: string) => {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: (data: Partial<CreateWorkspaceFormData>) => workspaceApi.updateWorkspace(workspaceId, data),
    onSuccess: data => {
      showToast('Workspace updated successfully!', 'success');

      navigate(-1);
      queryClient.setQueryData(['workspace', { id: data.id }], data);
      updateItemInCache({
        itemId: workspaceId,
        queryKey: 'workspaces',
        data,
      });
    },
    onError: (error: any) => {
      console.error('Update workspace error:', error);
      const errorMessage = error?.response?.data?.error || 'Failed to update workspace. Please try again.';
      showToast(errorMessage, 'error');
    },
  });
};

export default useUpdateWorkspace;
