import { useMutation } from '@tanstack/react-query';
import { TicketsApi } from '../services/ticketsApi';
import type { CreateComment } from '../types/tickets';
import { predicate } from '@/shared/utils/predicate';

import { queryClient } from '@/shared/lib';

export const useAddComment = () => {
  return useMutation({
    mutationFn: ({ supportId, data }: { supportId: string; data: CreateComment }) => TicketsApi.addComment(supportId, data),
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: query => predicate({ query, key: 'tickets' }),
        exact: false,
      });
    },
  });
};

export default useAddComment;
