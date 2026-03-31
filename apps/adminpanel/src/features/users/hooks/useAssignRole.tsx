import { useMutation } from '@tanstack/react-query';
import { rolesApi } from '../services';
import { queryClient } from '@/shared/lib';
import { showErrorToast } from '@rofodio/ui/show-error-toast';
import { predicate } from '@/shared/utils/predicate';

const useAssignRole = () => {
  return useMutation({
    mutationFn: ({ id, moderatorIds }: { id: string; moderatorIds: string[] }) => rolesApi.assignRole(id, moderatorIds),
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: query => predicate({ query, key: 'moderators' }),
        exact: false,
      });
    },
    onError: error => {
      showErrorToast(error);
    },
  });
};

export default useAssignRole;
