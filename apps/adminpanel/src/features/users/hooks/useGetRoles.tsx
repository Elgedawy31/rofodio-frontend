import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { rolesApi } from '../services';
import type { RolesResponse } from '../types';

const useGetRoles = ({
  page = 1,
  limit = 10,
  q,
  enabled = true,
  loc,
}: { page?: number; limit?: number; q?: string; enabled?: boolean; loc?: string } = {}) => {
  return useQuery<RolesResponse>({
    queryKey: ['roles', { page, limit, q, loc }],
    queryFn: () => {
      return rolesApi.getRoles({ page, limit, q, loc });
    },
    placeholderData: keepPreviousData,
    enabled,
  });
};

export default useGetRoles;
