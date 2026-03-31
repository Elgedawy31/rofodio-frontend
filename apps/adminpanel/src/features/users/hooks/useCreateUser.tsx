import { useMutation } from '@tanstack/react-query';
import { usersApi } from '../services';
import type { CreateUserFormData } from '../schemas';
import { queryClient } from '@/shared/lib';
import { showErrorToast } from '@rofodio/ui/show-error-toast';
import { predicate } from '@/shared/utils/predicate';

const useCreateUser = () => {
  return useMutation({
    mutationFn: (userData: CreateUserFormData) => usersApi.createUser(userData),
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

export default useCreateUser;
