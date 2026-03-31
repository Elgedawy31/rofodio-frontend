import { useMutation } from '@tanstack/react-query';
import { usersApi } from '../services';
import { showErrorToast } from '@rofodio/ui/show-error-toast';
import { queryClient } from '@/shared/lib';
import { predicate } from '@/shared/utils/predicate';

const useChangeStatus = () => {
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => usersApi.changeStatus(id, status),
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

export default useChangeStatus;
