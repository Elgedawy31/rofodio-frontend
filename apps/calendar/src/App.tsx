import React, { useEffect, Suspense, lazy } from "react";
import {
  Routes,
  Route,
  useLocation,
  useNavigate,
  Navigate,
} from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HeroUIProvider } from "@heroui/react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import Cookies from "js-cookie";
import "./App.css"
import "./css/style.css";
import "reactflow/dist/style.css";
import Layout from "@rofodio/ui/layout";
import { useThemeProvider } from 'host/theme-context';
import {
  getAllUsers,
  initializeUser,
} from "@rofodio/store/auth-slice";
import { useMessagesNotifications } from "@rofodio/utils/messages-notifications";


import ToastProvider from "@rofodio/ui/toast-provider";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import ProtectedRoute from "@rofodio/ui/protectedRoute";
import { AppDispatch, RootState, store } from "./store/Store";
import { useGoogleTokenManager } from "./hooks/useGoogleTokenManager";
import { signIn } from "@rofodio/store/auth-slice";

import 'rsuite/DatePicker/styles/index.css';
import { CustomProvider } from "rsuite";

// Individual lazy imports
const Signin = lazy(() => import("@rofodio/ui/signin"));
const Calendar = lazy(() => import("./pages/Calendar"));
import { loginEmailUser } from '@rofodio/store/email-auth--slice'
// Lazy load notification sound
const notificationSound = new Audio("/notificationSound.mp3");
notificationSound.preload = "none"; // Only load when needed

interface GoogleAccount {
  token: string;
  tokenExpiry: number | null;
  [key: string]: any;
}
function App() {
  const location = useLocation();
  const appointmentId = location.state?.appointmentId || null;
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const { validateAndUpdateTokens } = useGoogleTokenManager();
  const { channels, groups, activeChat } = useSelector(
    (state: RootState) => state.chats
  );
  const checkGoogleAccounts = () => {
    const accounts: GoogleAccount[] = JSON.parse(
      localStorage.getItem("googleAccounts") || "[]"
    );
    const updatedAccounts = accounts.map((account: GoogleAccount) => ({
      ...account,
      tokenExpiry: null,
    }));
    localStorage.setItem("googleAccounts", JSON.stringify(updatedAccounts));
  };


  // Google token check
  useEffect(() => {
    checkGoogleAccounts();
    validateAndUpdateTokens();
  }, []);

  // Handle scroll behavior
  useEffect(() => {
    const html = document.querySelector("html") as HTMLElement;
    html.style.scrollBehavior = "auto";
    window.scroll({ top: 0 });
    html.style.scrollBehavior = "";
  }, [location.pathname]);

  // Auth check
  useEffect(() => {
    const token = Cookies.get("token");
    if (
      !token &&
      !location.pathname.includes("booking") &&
      !location.pathname.includes("thank-you") &&
      location.pathname !== "/signin" &&
      location.pathname !== "/forget-password" &&
      !location.pathname.includes("reset-password") &&
      !location.pathname.includes("meeting")
    ) {
      navigate("/signin");
    } else {
      dispatch(initializeUser());
    }
  }, [dispatch, navigate]);

  // Fetch users
  useEffect(() => {
    const token = Cookies.get("token");
    if (token) {
      dispatch(getAllUsers());
    }
  }, [user, dispatch]);



  useMessagesNotifications(user, channels, groups, activeChat);

  return (
    <>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* unprotected routes without layout */}
          <Route path="/signin" element={<Signin signIn={signIn} loginEmailUser={loginEmailUser} />} />
          {/* Auth routes without layout(nav & sideBar) */}

          {/* Main app routes with layout */}
          <Route
            element={
              <ProtectedRoute>
                <Layout
                />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Calendar appointmentId={appointmentId} />} />
            {/* Catch all routes - Redirect to 404 */}
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Route>

          {/* 404 route */}
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

function CustomProviderWrapper({ children }: { children: React.ReactNode }) {
  const { currentTheme } = useThemeProvider();

  return <CustomProvider theme={currentTheme}>{children}</CustomProvider>;
}

function AppWrapper() {
  const queryClient = new QueryClient();
  const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  return (
    <Provider store={store}>
      <GoogleOAuthProvider clientId={CLIENT_ID}>
        <QueryClientProvider client={queryClient}>
          <HeroUIProvider>
            <CustomProviderWrapper>
              <App />
              <ToastProvider />
            </CustomProviderWrapper>
          </HeroUIProvider>
        </QueryClientProvider>
      </GoogleOAuthProvider>
    </Provider>
  );
}

export default AppWrapper;
