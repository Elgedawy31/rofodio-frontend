import React, { useEffect, Suspense, lazy } from "react";
import { Routes, Route, useLocation, useNavigate, Navigate } from "react-router-dom";
import Layout from "@rofodio/ui/layout";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "js-cookie";
import { useMessagesNotifications } from "@rofodio/utils/messages-notifications";

import "./App.css"
import "./css/style.css";
import { RootState, store } from "./store/Store";
import { Provider } from "react-redux";
import ToastProvider from "@rofodio/ui/toast-provider";

import { HeroUIProvider } from "@heroui/react";

import {
  getAllUsers,
  initializeUser,
} from "@rofodio/store/auth-slice";
import {
  fetchChannels,
  fetchGroups,

  initializeNotifications,

} from "@rofodio/store/chats-slice";

import LoadingSpinner from "@rofodio/ui/loading-spinner";
import ProtectedRoute from "@rofodio/ui/protectedRoute";

import { signIn } from "@rofodio/store/auth-slice";
import { loginEmailUser } from '@rofodio/store/email-auth--slice'

// Individual lazy imports
const Signin = lazy(() => import("@rofodio/ui/signin"));
const Messages = lazy(() => import("./pages/Messages"));





declare global {
  interface Window {
    process: any;
  }
}

function App() {
  const location = useLocation();
  const dispatch = useDispatch<any>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);

  const { channels, groups, activeChat } = useSelector(
    (state: RootState) => state.chats
  );


  // Initialize notifications from localStorage
  useEffect(() => {
    const token = Cookies.get("token");
    if (token) {
      if (window.localStorage.getItem("messagesNotifications")) {
        const storedNotifications = JSON.parse(
          window.localStorage.getItem("messagesNotifications")!
        ) || { channel: [], group: [], dm: [] };
        dispatch(initializeNotifications(storedNotifications));
      } else {
        window.localStorage.setItem(
          "messagesNotifications",
          JSON.stringify({ channel: [], group: [], dm: [] })
        );
      }
    }
  }, []);

  // Handle scroll behavior
  useEffect(() => {
    const html = document.querySelector("html")!;
    html.style.scrollBehavior = "auto";
    window.scroll({ top: 0 });
    html.style.scrollBehavior = "";
  }, [location.pathname]);

  // Auth check
  useEffect(() => {
    const token = Cookies.get("token");
    if (
      !token &&
      location.pathname !== "/signin" &&
      location.pathname !== "/forget-password" &&
      !location.pathname.includes("reset-password")
    ) {
      navigate("/signin");
    } else {
      dispatch(initializeUser() as any);
    }
  }, [dispatch, navigate]);

  // Fetch users, channels and groups
  useEffect(() => {
    const token = Cookies.get("token");
    if (token) {
      dispatch(getAllUsers());
      dispatch(fetchChannels());
      dispatch(fetchGroups());
    }
  }, [user, dispatch]);


  useMessagesNotifications(user, channels, groups, activeChat)



  return (
    <>
      <Suspense fallback={<LoadingSpinner />}>
        {/* <VideoCall /> */}
        <Routes>
          {/* unprotected routes without layout */}
          <Route path="/signin" element={<Signin signIn={signIn} loginEmailUser={loginEmailUser} />} />
          {/* Main app routes with layout */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Messages />} />
            {/* Catch all route - Redirect to 404 */}
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Route>
          {/* Catch all route - Redirect to 404 */}
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

function AppWrapper() {
  return (
    <Provider store={store}>
      <HeroUIProvider>
        <App />
        <ToastProvider />
      </HeroUIProvider>
    </Provider>
  );
}

export default AppWrapper;