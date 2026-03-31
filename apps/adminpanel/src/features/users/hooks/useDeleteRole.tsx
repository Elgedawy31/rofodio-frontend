import { useMutation } from '@tanstack/react-query';
import { rolesApi } from '../services';
import { queryClient } from '@/shared/lib';
import { showErrorToast } from '@rofodio/ui/show-error-toast';
import { predicate } from '@/shared/utils/predicate';

const useDeleteRole = () => {
  return useMutation({
    mutationFn: (id: string) => rolesApi.deleteRole(id),
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: query => predicate({ query, key: 'roles' }),
        exact: false,
      });
    },
    onError: error => {
      showErrorToast(error);
    },
  });
};

export default useDeleteRole;
