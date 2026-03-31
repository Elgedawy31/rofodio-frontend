import { useMutation } from '@tanstack/react-query';
import { rolesApi } from '../services';
import { queryClient } from '@/shared/lib';
import { showErrorToast } from '@rofodio/ui/show-error-toast';
import type { Role } from '../types';
import type { RoleFormData } from '../schemas';
import { predicate } from '@/shared/utils/predicate';

const useAddRole = () => {
  return useMutation<Role, unknown, RoleFormData>({
    mutationFn: rolesApi.createRole,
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

export default useAddRole;
