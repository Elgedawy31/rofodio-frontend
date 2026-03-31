import { useMutation } from '@tanstack/react-query';
import { authApi } from '../services/authApi';
import showToast from '@rofodio/utils/show-toast';
import type { SigninFormData } from '../types/auth';
import { queryClient } from '@/shared/lib';
import { useNavigate } from 'react-router-dom';

const useLogin = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ email, password }: SigninFormData) => authApi.login(email, password),
    onSuccess: data => {
      showToast('Login successful! Welcome back.', 'success');
      queryClient.setQueryData(['me'], data.user);
      navigate('/');
    },
    onError: (error: any) => {
      console.error('Login error:', error);
      const errorMessage = error?.response?.data?.error || 'Login failed. Please check your credentials.';
      showToast(errorMessage, 'error');
    },
  });
};

export default useLogin;
