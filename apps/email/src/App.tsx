import React, { useEffect, Suspense, lazy, useState } from "react";
import {
  Routes,
  Route,
  useLocation,
  useNavigate,
  Navigate,
  useParams,
} from "react-router-dom";
import { useDispatch } from "react-redux";
import { Provider } from "react-redux";
import { HeroUIProvider } from "@heroui/react";
import Cookies from "js-cookie";
import showToast from "@rofodio/utils/show-toast";
import { useMessagesNotifications } from "@rofodio/utils/messages-notifications";

import "./App.css"
import "./css/style.css";
import Layout from "@rofodio/ui/layout";
import {
  getAllUsers,
  initializeUser,
} from "@rofodio/store/auth-slice";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import ProtectedRoute from "@rofodio/ui/protectedRoute";
import ToastProvider from "@rofodio/ui/toast-provider";
import { AppDispatch, RootState, store } from "./store/Store";
import { useSelector } from "react-redux";
import { UserData } from "@rofodio/types/emails";
import { Mail } from "lucide-react";
import EmailLoginModal from "./partials/email/EmailLoginModal";
// Lazy load pages
const EmailLayout = lazy(() => import("./partials/EmailLayout"));
// const PageNotFound = lazy(() => import("./partials/email/NoDataMsg"));
const EmailInbox = lazy(() => import("./partials/email/EmailInbox"));
// const EmailCompose = lazy(() => import("./partials/email/Compose"));
const EmailView = lazy(() => import("./partials/email/Email"));
const NewEmail = lazy(() => import("./partials/email/NewEmail"));
const EmailProfile = lazy(() => import("./partials/email/EmailProfile"));
const EmailDashboard = lazy(
  () => import("./partials/email/dashboard/EmailDashboard")
);
const EmailUsers = lazy(() => import("./partials/email/dashboard/EmailUsers"));
const EmailNewUser = lazy(
  () => import("./partials/email/dashboard/EmailNewUser")
);
const EmailUserProfile = lazy(
  () => import("./partials/email/dashboard/EmailUserProfile")
);

const EmailNewUserWrapper: React.FC = () => {

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <EmailNewUser
      userId={id}
      onClose={() => navigate("/email/admin/accounts")}
    />
  );
};

interface ProtectedRouteProps {
  requireAdmin: boolean;
  children: React.ReactNode;
}

function App() {
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const { channels, groups, activeChat } = useSelector(
    (state: RootState) => state.chats
  );
  const [showEmailLoginModal, setShowEmailLoginModal] =
    useState<boolean>(false);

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
      location.pathname !== "/signin" &&
      location.pathname !== "/forget-password" &&
      !location.pathname.includes("reset-password")
    ) {
      navigate("/signin");
    } else {
      dispatch(initializeUser());
    }
  }, [dispatch, navigate]);

  useEffect(() => {
    const token = Cookies.get("token");
    if (token) {
      dispatch(getAllUsers());
    }
  }, [user, dispatch]);

  const userDataString = localStorage.getItem("userData");
  const userDetails: UserData | null = userDataString
    ? JSON.parse(userDataString)
    : null;

  const EmailProtectedRoute: React.FC<ProtectedRouteProps> = ({
    requireAdmin,
    children,
  }) => {
    const isAuthenticated = !!user;

    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }

    if (
      requireAdmin &&
      (!user?.isWorkspaceAdmin || user?.isWorkspaceAdmin !== true)
    ) {
      return <Navigate to="/" replace />;
    }
    return <>{children}</>;
  };

  useMessagesNotifications(user, channels, groups, activeChat)
  return (
    <>
      {!userDetails?.email ? (
        <div className="flex h-full items-center justify-center py-12">
          <div className="text-center px-6">
            <div className="inline-flex items-center justify-center w-16 h-16 mb-6 bg-blue-100 dark:bg-blue-900 rounded-full">
              <Mail className="w-8 h-8 text-blue-600 dark:text-blue-300" />
            </div>
            <h2 className="mb-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
              Email Access Required
            </h2>
            <p className="mb-6 text-gray-600 dark:text-gray-400">
              Please sign in to access your email dashboard
            </p>
            <button
              //   onClick={() => navigate("/profile")}
              onClick={() => setShowEmailLoginModal(true)}
              className="inline-flex items-center px-6 py-3 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-150"
            >
              Sign In
            </button>
          </div>
          {showEmailLoginModal ? (
            <EmailLoginModal
              onClose={() => setShowEmailLoginModal(false)}
              showToast={showToast}
            />
          ) : null}
        </div>
      ) : (
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* unprotected routes without layout */}
            {/* <Route path="/signin" element={<Signin signIn={signIn} loginEmailUser={loginEmailUser} />} /> */}
            {/* Main app routes with layout */}
            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route element={<EmailLayout />}>
                <Route path="/" element={<EmailInbox />} />
                <Route path="/inbox" element={<EmailInbox />} />
                <Route path="/account" element={<EmailProfile />} />
                <Route path="/email/:id" element={<EmailView />} />
                <Route path="/newEmail" element={<NewEmail />} />
                {/* <Route path="admin" element={<Email />} /> */}
                {/* <Route path="admin/accounts" element={<Email />} /> */}
                {/* Catch all route - Redirect to 404 */}
                <Route path="*" element={<Navigate to="/404" replace />} />
                <Route
                  path="admin"
                  element={
                    <EmailProtectedRoute requireAdmin={true}>
                      <EmailDashboard />
                    </EmailProtectedRoute>
                  }
                />
                <Route
                  path="admin/accounts"
                  element={
                    <EmailProtectedRoute requireAdmin={true}>
                      <EmailUsers />
                    </EmailProtectedRoute>
                  }
                />
                <Route
                  path="admin/new/:id"
                  element={
                    <EmailProtectedRoute requireAdmin={true}>
                      <EmailNewUserWrapper />
                    </EmailProtectedRoute>
                  }
                />
                <Route
                  path="admin/accounts/info"
                  element={
                    <EmailProtectedRoute requireAdmin={true}>
                      <EmailUserProfile />
                    </EmailProtectedRoute>
                  }
                />
              </Route>
              {/* Catch all route - Redirect to 404 */}
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Route>
            {/* Catch all route - Redirect to 404 */}
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </Suspense>
      )}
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