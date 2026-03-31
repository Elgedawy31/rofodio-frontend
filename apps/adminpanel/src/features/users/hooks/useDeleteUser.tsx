import { useMutation } from '@tanstack/react-query';
import { usersApi } from '../services';
import { queryClient } from '@/shared/lib';
import { showErrorToast } from '@rofodio/ui/show-error-toast';
import { predicate } from '@/shared/utils/predicate';

const useDeleteUser = () => {
  return useMutation({
    mutationFn: (id: string) => usersApi.deleteUser(id),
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

export default useDeleteUser;
