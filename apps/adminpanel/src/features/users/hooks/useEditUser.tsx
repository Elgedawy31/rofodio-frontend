import { useMutation } from '@tanstack/react-query';
import { usersApi } from '../services';
import { queryClient } from '@/shared/lib';
import type { EditUserFormData } from '../schemas';
import { showErrorToast } from '@rofodio/ui/show-error-toast';
import type { ModeratorInfo } from '../types';
import { predicate } from '@/shared/utils/predicate';

const useEditUser = ({ currentUser }: { currentUser?: ModeratorInfo } = {}) => {
  return useMutation({
    mutationFn: ({ id, user }: { id: string; user: Partial<EditUserFormData> }) => usersApi.updateUser(id, user),
    onSuccess: data => {
      queryClient.refetchQueries({
        predicate: query => predicate({ query, key: 'moderators' }),
        exact: false,
      });
      if (data.id === currentUser?.id) {
        queryClient.setQueryData(['me'], data);
        localStorage.setItem('user', JSON.stringify(data));
      }
    },
    onError: error => {
      showErrorToast(error);
    },
  });
};

export default useEditUser;
