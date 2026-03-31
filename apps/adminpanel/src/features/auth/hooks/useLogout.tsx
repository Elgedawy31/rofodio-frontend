import { useMutation } from '@tanstack/react-query';
import { authApi } from '../services/authApi';

const useLogout = () => {
  return useMutation({
    mutationFn: authApi.logout,
  });
};

export default useLogout;
