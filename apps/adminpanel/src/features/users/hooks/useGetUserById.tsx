import { useQuery } from '@tanstack/react-query';
import { usersApi } from '../services';
import type { ModeratorInfo } from '../types';

const useGetUserById = ({ id, enabled = true }: { id: string; enabled?: boolean }) => {
  return useQuery<ModeratorInfo | null>({
    queryKey: ['moderators', { id }],
    queryFn: () => usersApi.getUserById(id),
    enabled: enabled && !!id,
  });
};

export default useGetUserById;
