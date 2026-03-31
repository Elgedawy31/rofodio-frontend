import { authApi } from '@/features/auth/services/authApi';
import type { ModeratorInfo } from '@/features/users/types/user';
import { useQuery } from '@tanstack/react-query';

export const useCurrentUser = ({ enabled = true }: { enabled?: boolean }) => {
  return useQuery<ModeratorInfo>({
    queryKey: ['me'],
    queryFn: authApi.currentUser,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false, // Don't retry if user is not authenticated
    enabled,
  });
};
