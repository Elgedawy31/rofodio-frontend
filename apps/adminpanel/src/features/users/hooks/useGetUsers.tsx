import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { usersApi } from '../services';
import type { UsersResponse } from '../types';

const useGetUsers = ({
  page = 1,
  limit = 10,
  q,
  status,
  role,
  enabled = true,
}: {
  page?: number;
  limit?: number;
  q?: string;
  status?: string;
  role?: string;
  enabled?: boolean;
}) => {
  return useQuery<UsersResponse>({
    queryKey: ['moderators', { page, limit, q, status }],
    queryFn: () => {
      return usersApi.getUsers({ page, limit, q, status, role });
    },
    placeholderData: keepPreviousData,
    enabled,
  });
};

export default useGetUsers;
