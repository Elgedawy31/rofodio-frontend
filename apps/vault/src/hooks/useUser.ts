import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getMe,
  login,
  logout,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} from '../api/user';

// Original hook that returns the full response
export const useAuthRaw = () =>
  useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

// Enhanced hook that extracts the user data
export const useAuth = () => {
  const { data: response, isLoading, error, ...rest } = useAuthRaw();
  return {
    data: response?.data,
    isLoading,
    error,
    ...rest,
  };
};

export const useLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: ['me'] });
    },
  });
};

// Original hook that returns the full response
export const useAllUsersRaw = () =>
  useQuery({
    queryKey: ['users'],
    queryFn: getAllUsers,
    staleTime: 1000 * 60,
  });

// Enhanced hook that extracts the users data
export const useAllUsers = () => {
  const { data: response, isLoading, error, ...rest } = useAllUsersRaw();
  return {
    data: response?.data,
    isLoading,
    error,
    ...rest,
  };
};

// Original hook that returns the full response
export const useUserByIdRaw = (id: string) =>
  useQuery({
    queryKey: ['user', id],
    queryFn: () => getUserById(id),
    enabled: !!id,
  });

// Enhanced hook that extracts the user data
export const useUserById = (id: string) => {
  const { data: response, isLoading, error, ...rest } = useUserByIdRaw(id);
  return {
    data: response?.data,
    isLoading,
    error,
    ...rest,
  };
};

export const useUpdateUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
};
