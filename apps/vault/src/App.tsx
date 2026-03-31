import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Dashboard from '@pages/Dashboard';
import MyFiles from './pages/Files/MyFiles';
import Recent from './pages/Files/Recent';
import Shared from './pages/Files/Shared';
import Starred from './pages/Files/Starred';
import Bin from './pages/Files/Bin';
import Storage from './pages/Storage';
import Settings from './pages/Settings';
import Passwords from './pages/Passwords';
import PasswordCheckUp from './pages/PasswordCheckUp';
import { initializeUser, signIn } from "@rofodio/store/auth-slice";
import { lazy, Suspense, useEffect } from 'react';
import { loginEmailUser } from '@rofodio/store/email-auth--slice'
import Cookies from 'js-cookie';
import { Provider, useDispatch } from "react-redux";
import Layout from "@rofodio/ui/layout";
import { store } from './store/Store';
import { HeroUIProvider } from '@heroui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ToastProvider from "@rofodio/ui/toast-provider";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import ProtectedRoute from "@rofodio/ui/protectedRoute";
import './index.css';

const Signin = lazy(() => import("@rofodio/ui/signin"));


// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});


function App() {
  const dispatch = useDispatch<any>();
  const navigate = useNavigate();

  // Auth check
  useEffect(() => {
    const token = Cookies.get("token");
    if (
      !token
    ) {
      navigate("/signin");
    } else {
      dispatch(initializeUser());
    }
  }, [dispatch, navigate]);

  return (
    <Suspense fallback={<LoadingSpinner />}>

      <Routes>
        {/* Public routes */}
        <Route path="/signin" element={<Signin signIn={signIn} loginEmailUser={loginEmailUser} />} />

        {/* Protected routes with sidebar and navbar */}
        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="" element={<Dashboard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/files">
            <Route path="my-files" element={<MyFiles />} />
            <Route path="recent" element={<Recent />} />
            <Route path="shared" element={<Shared />} />
            <Route path="starred" element={<Starred />} />
            <Route path="bin" element={<Bin />} />
          </Route>
          <Route path="/storage" element={<Storage />} />
          <Route path="/passwords" element={<Passwords />} />
          <Route path="/password-checkup" element={<PasswordCheckUp />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Route>

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Suspense>
  );
}

function AppWrapper() {

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <HeroUIProvider>
          <App />
          <ToastProvider />
        </HeroUIProvider>
      </QueryClientProvider>
    </Provider>
  );
}

export default AppWrapper;
