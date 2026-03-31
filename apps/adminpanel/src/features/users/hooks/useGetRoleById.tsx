import { useQuery } from '@tanstack/react-query';
import { rolesApi } from '../services';

const useGetRoleById = (id: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['roles', { id }],
    queryFn: () => rolesApi.getRoleById(id),
    enabled: enabled && !!id,
  });
};

export default useGetRoleById;
