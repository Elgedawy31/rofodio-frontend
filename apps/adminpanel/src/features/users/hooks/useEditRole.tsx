import { useMutation } from '@tanstack/react-query';
import { rolesApi } from '../services';
import type { Role } from '../types';
import type { EditRoleFormData } from '../schemas';
import { showErrorToast } from '@rofodio/ui/show-error-toast';
import { predicate } from '@/shared/utils/predicate';
import { queryClient } from '@/shared/lib';

type EditRole = {
  id: string;
  role: EditRoleFormData;
};

const useEditRole = () => {
  return useMutation<Role, unknown, EditRole>({
    mutationFn: ({ id, role }: { id: string; role: EditRoleFormData }) => rolesApi.updateRole(id, role),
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

export default useEditRole;
