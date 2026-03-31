import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useMatch } from "react-router-dom";
import { ProtectedLayout } from "./components/ProtectedLayout";
import ForgetPassword from "./pages/ForgetPassword";
import ResetPassword from "./pages/ResetPassword";
import PageNotFound from "./pages/PageNotFound";
import { initializeUser, signIn, getAllUsers } from "@rofodio/store/auth-slice";
import { CustomProvider } from 'rsuite';
import { loginEmailUser } from '@rofodio/store/email-auth--slice'
import ProtectedRoute from "@rofodio/ui/protectedRoute";
import ToastProvider from "@rofodio/ui/toast-provider";

// css 
import "./App.css"
import "./styles/style.css"
import "./styles/react-resizable.css";
import 'rsuite/DatePicker/styles/index.css';
import "./styles/dark-mode-overrides.css";


const Signin = lazy(() => import("@rofodio/ui/signin"));
// @ts-ignore
const Email = lazy(() => import("email/email"));
// @ts-ignore
const Communication = lazy(() => import("communication/communication"));
// @ts-ignore
const TeamApp = lazy(() => import("teamapp/teamapp"));
// @ts-ignore
const Messenger = lazy(() => import("messenger/messenger"));
// @ts-ignore
const Solaris = lazy(() => import("solaris/solaris"));
// @ts-ignore
const Calendar = lazy(() => import("calendar/calendar"));
// @ts-ignore
const Crm = lazy(() => import("crm/crm"));
// @ts-ignore
const Projects = lazy(() => import("projects/projects"));
// @ts-ignore
const Vault = lazy(() => import("vault/vault"));

import Cookies from "js-cookie";
import { AppDispatch } from "./store/Store";
import { useDispatch, useSelector } from "react-redux";
import { fetchChannels, fetchGroups } from "@rofodio/store/chats-slice";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { VideoCallProvider } from "./context/VideoCallContext";
import VideoCall from "./partials/messages/VideoCall";
import { CallProvider } from './context/CallContext';
import ThemeProvider, { useThemeProvider } from "./context/ThemeContext";
import ErrorBoundary from "./components/ErrorBoundary";
import { useDynamicCSS } from "./hooks/useDynamicCSS";


function CustomProviderWrapper({ children }: { children: React.ReactNode }) {
  const { currentTheme } = useThemeProvider();



  return (
    <CustomProvider>
      {children}
    </CustomProvider>
  );
}

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: any) => state.auth ?? {});

  useDynamicCSS();

  // Fetch users , channels and groups
  useEffect(() => {
    const token = Cookies.get("token");

    if (token) {
      dispatch(getAllUsers());
      dispatch(fetchChannels());
      dispatch(fetchGroups());
    }
  }, [dispatch]);

  useEffect(() => {
    const token = Cookies.get("token");
    if (!user && token) {
      dispatch(initializeUser());
    }
  }, [dispatch, user]);

  return (
    <>
      <CallProvider>
        <VideoCallProvider>
          {/* <Layout> */}
          <CustomProviderWrapper>
            <Suspense fallback={<LoadingSpinner />}>
              <VideoCall />
              <Routes>
                <Route element={<Signin signIn={signIn} loginEmailUser={loginEmailUser} />} path="/" />
                <Route element={<Signin signIn={signIn} loginEmailUser={loginEmailUser} />} path="/signin" />
                <Route element={<ForgetPassword />} path="/forget-password" />
                <Route element={<ResetPassword />} path="/reset-password/:id" />
                <Route element={<ProtectedRoute>
                  <ProtectedLayout />
                </ProtectedRoute>}>
                  <Route element={<Email />} path="/email/*" />
                  <Route element={<Communication />} path="/communication/*" />
                  <Route element={<TeamApp />} path="/teamApp/*" />
                  <Route element={<Messenger />} path="/messenger/*" />
                  <Route element={<Solaris />} path="/solaris/*" />
                  <Route element={<Calendar />} path="/calendar/*" />
                  <Route element={<Crm />} path="/productivity/crm/*" />
                  <Route element={<Projects />} path="/productivity/projects/*" />
                  <Route element={<Vault />} path="/vault/*" />
                </Route>

                <Route path="/404" element={<PageNotFound />} />
                <Route path="*" element={<Navigate to="/404" replace />} />
              </Routes>
            </Suspense>
          </CustomProviderWrapper>
          {/* </Layout> */}
        </VideoCallProvider>
      </CallProvider>
    </>
  );
}

function AppWrapper() {
  return (
    <ThemeProvider>
      <ErrorBoundary>
        <App />
        <ToastProvider />
      </ErrorBoundary>
    </ThemeProvider>
  );
}

export default AppWrapper;
