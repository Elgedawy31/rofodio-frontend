import { useState, useEffect } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';

import Sidebar from './Sidebar';
import NavBar from './NavBar';
import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
import Cookies from 'js-cookie';
import { LoadingSpinner } from '../LoadingSpinner';
import { AxiosError } from 'axios';
import showToast from '@rofodio/utils/show-toast';

export const ProtectedLayout = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const token = Cookies.get('token');
  const { data: currentUser, isPending, error } = useCurrentUser({ enabled: !!token });

  // Check permissions using useEffect to prevent multiple executions
  useEffect(() => {
    if (!error && !isPending && currentUser && pathname.startsWith('/users') && !currentUser?.role?.permissions?.users?.read) {
      navigate('/dashboard');
      showToast("You don't have access to visit this page", 'error');
    }
  }, [currentUser, pathname, error, isPending, navigate]);

  // Redirect to signin if no token or if there's an authentication error (invalid token)
  if (!token || (error && !isPending)) {
    // Clear invalid token if there's an auth error
    if (error && token) {
      if (error instanceof AxiosError) {
        showToast(error?.response?.data?.error || 'An error occurred', 'error');
      }
      Cookies.remove('token');
      localStorage.removeItem('user');
    }
    return <Navigate to="/signin" replace />;
  }

  if (isPending) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
        <LoadingSpinner />;
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900">
      <main className="flex-1 flex h-[100dvh] overflow-hidden dark:bg-gray-900">
        <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <div className={`relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden border-t-0 bg-mainBg dark:bg-transparent `}>
          {<NavBar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />}
          <Outlet />
        </div>
      </main>
    </div>
  );
};
