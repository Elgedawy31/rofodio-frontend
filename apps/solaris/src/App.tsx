import React, { useEffect, Suspense, lazy } from "react";
import { Routes, Route, useLocation, useNavigate, Navigate } from "react-router-dom";
import Layout from "@rofodio/ui/layout";
import { useDispatch, useSelector } from "react-redux";
import Cookies from "js-cookie";

import "./App.css"
import "./css/style.css";
import "reactflow/dist/style.css";

import { Provider } from "react-redux";
import ToastProvider from "@rofodio/ui/toast-provider";

import { HeroUIProvider } from "@heroui/react";

import { initializeUser, signOut } from "@rofodio/store/auth-slice";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { useMessagesNotifications } from "@rofodio/utils/messages-notifications";

import { AiChatProvider } from "./context/AiChatContext";
import ProtectedRoute from "@rofodio/ui/protectedRoute";
import { AppDispatch, RootState, store } from "./store/Store";
import { signIn } from "@rofodio/store/auth-slice";
import { loginEmailUser } from '@rofodio/store/email-auth--slice'

const Signin = lazy(() => import("@rofodio/ui/signin"));
const Solaris = lazy(() => import("./pages/Solaris"));



function App() {

  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const { channels, groups, activeChat } = useSelector(
    (state: RootState) => state.chats
  );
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
    } else {
      dispatch(initializeUser());
    }
  }, [dispatch, navigate]);

  useMessagesNotifications(user, channels, groups, activeChat)

  return (
    <>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* unprotected routes without layout */}
          <Route path="/signin" element={<Signin signIn={signIn} loginEmailUser={loginEmailUser} />} />

          {/* Main app protected routes with layout */}
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Solaris />} />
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
      <AiChatProvider>
        <HeroUIProvider>
          <App />
          <ToastProvider />
        </HeroUIProvider>
      </AiChatProvider>
    </Provider>
  );
}

export default AppWrapper;