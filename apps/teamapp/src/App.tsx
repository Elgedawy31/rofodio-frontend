import { useEffect, Suspense, lazy } from "react";
import { Routes, Route, useLocation, useNavigate, Navigate } from "react-router-dom";
import Layout from "@rofodio/ui/layout";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "js-cookie";
import { CustomProvider } from 'rsuite';

import "./App.css"
import "./css/style.css";

import "reactflow/dist/style.css";

import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HeroUIProvider } from "@heroui/react";
import { useMessagesNotifications } from "@rofodio/utils/messages-notifications";

import {
  getAllUsers,
  initializeUser,
} from "@rofodio/store/auth-slice";
import {
  fetchChannels,
  fetchGroups,
  initializeNotifications,
} from "@rofodio/store/chats-slice";
import { useGoogleTokenManager } from "./hooks/useGoogleTokenManager";
import ThankYouPage from "./pages/ThankYouPage";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { MeetingRoomProvider } from "./context/MeetingRoomContext";
import { logoutEmailUser } from "@rofodio/store/email-auth--slice";
import ProtectedRoute from "@rofodio/ui/protectedRoute";
import { AppDispatch, RootState, store } from "./store/Store";

import { signIn } from "@rofodio/store/auth-slice";
import ToastProvider from "@rofodio/ui/toast-provider";
import { loginEmailUser } from '@rofodio/store/email-auth--slice'
import { useThemeProvider } from "host/theme-context";
import CreateTicket from "./pages/CreateTicket";

// Individual lazy imports
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Company = lazy(() => import("./pages/Company"));
const MeetingRoom = lazy(() => import("./pages/MeetingRoom"));
const Users = lazy(() => import("./pages/Users"));
const Profile = lazy(() => import("./pages/Profile"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Meeting = lazy(() => import("./pages/Meeting"));
const BookingCalendar = lazy(() => import("./pages/BookingCalendar"));
const TicketDetails = lazy(() => import("./pages/TicketDetails"));
const Signin = lazy(() => import("@rofodio/ui/signin"));


function App() {

  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const { channels, groups, activeChat } = useSelector(
    (state: RootState) => state.chats
  );

  const { validateAndUpdateTokens } = useGoogleTokenManager();


  const checkGoogleAccounts = () => {
    const accounts = JSON.parse(localStorage.getItem("googleAccounts") || "[]");
    const updatedAccounts = accounts.map((account: any) => ({
      ...account,
      tokenExpiry: null,
    }));
    localStorage.setItem("googleAccounts", JSON.stringify(updatedAccounts));
  };

  const checkEmailUser = () => {
    const userData = JSON.parse(localStorage.getItem("userData") || "{}");
    if (!userData) {
      dispatch(logoutEmailUser());
    }
  };

  useEffect(() => {
    checkEmailUser();
  }, []);

  // Google token check
  // Initialize notifications from localStorage
  useEffect(() => {
    const token = Cookies.get("token");
    if (token) {
      if (window.localStorage.getItem("messagesNotifications")) {
        const storedNotifications = JSON.parse(
          window.localStorage.getItem("messagesNotifications") || ""
        ) || { channel: [], group: [], dm: [] };
        dispatch(initializeNotifications(storedNotifications));
      } else {
        window.localStorage.setItem(
          "messagesNotifications",
          JSON.stringify({ channel: [], group: [], dm: [] })
        );
      }
    }
    checkGoogleAccounts();
    validateAndUpdateTokens();
  }, []);

  // Handle scroll behavior
  useEffect(() => {
    const htmlElement = document.querySelector("html");
    if (htmlElement) {
      htmlElement.style.scrollBehavior = "auto";
      window.scroll({ top: 0 });
      htmlElement.style.scrollBehavior = "";
    }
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
    } else if (!user?.email) {
      dispatch(initializeUser());
    }
  }, [location.pathname, dispatch, navigate]);

  // Fetch users , channels and groups
  useEffect(() => {
    const token = Cookies.get("token");
    if (token && user?.email) {
      dispatch(getAllUsers());
      dispatch(fetchChannels());
      dispatch(fetchGroups());
    }
  }, [user, dispatch]);

  // Use the messages notifications hook
  useMessagesNotifications(user, channels, groups, activeChat);




  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        {/* unprotected routes without layout(nav & sideBar) */}
        <Route path="/meeting/:name" element={<Meeting />} />
        <Route path="/signin" element={<Signin signIn={signIn} loginEmailUser={loginEmailUser} />} />
        <Route path="/booking/:id" element={<BookingCalendar />} />
        <Route path="/thank-you" element={<ThankYouPage />} />

        {/* Main app protected routes with layout */}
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


          <Route path="/notifications" element={<Notifications />} />

          <Route path="/meetingRoom" element={<MeetingRoom />} />
          <Route path="/users" element={<Users />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/users/ticket/:ticketId" element={<TicketDetails />} />
          <Route path="/users/create-ticket" element={<CreateTicket />} />

          <Route path="/company" element={<Company />} />
          {/* Catch all route - Redirect to 404 */}
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Route>

        {/* Catch all route - Redirect to 404 */}
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Suspense>
  );
}

function CustomProviderWrapper({ children }: { children: React.ReactNode }) {
  const { currentTheme } = useThemeProvider();

  return (
    <CustomProvider theme={currentTheme as "light" | "dark" | "high-contrast" | undefined}>
      {children}
    </CustomProvider>
  );
}

function AppWrapper() {
  const queryClient = new QueryClient();
  const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  return (
    <Provider store={store}>
      <GoogleOAuthProvider clientId={CLIENT_ID}>
        <QueryClientProvider client={queryClient}>
          <MeetingRoomProvider>
            <HeroUIProvider>
              <CustomProviderWrapper>
                <App />
                <ToastProvider />
              </CustomProviderWrapper>
            </HeroUIProvider>
          </MeetingRoomProvider>
        </QueryClientProvider>
      </GoogleOAuthProvider>
    </Provider>
  );
}

export default AppWrapper;
