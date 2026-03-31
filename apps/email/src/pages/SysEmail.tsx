import React, { useState } from "react";
import { Mail } from "lucide-react";
import { useSelector } from "react-redux";
import {
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from "react-router-dom";

import EmailSidebar from "../partials/email/EmailSidebar";
import EmailHeader from "../partials/email/EmailHeader";
import EmailProfile from "../partials/email/EmailProfile";
import EmailInbox from "../partials/email/EmailInbox";
import EmailContent from "../partials/email/Email";
import NewEmail from "../partials/email/NewEmail";
import EmailDashboard from "../partials/email/dashboard/EmailDashboard";
import EmailNewUser from "../partials/email/dashboard/EmailNewUser";
import EmailUsers from "../partials/email/dashboard/EmailUsers";
import EmailUserProfile from "../partials/email/dashboard/EmailUserProfile";
import { UserData } from "@rofodio/types/emails";
import EmailLoginModal from "./../partials/email/EmailLoginModal";
import showToast from "@rofodio/utils/show-toast";

// Wrapper component for EmailNewUser to provide required props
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

interface RootState {
  emailAuth: {
    user: UserData | null;
  };
}

interface ProtectedRouteProps {
  requireAdmin: boolean;
  children: React.ReactNode;
}

function SysEmail() {
  const [emailSidebarOpen, setEmailSidebarOpen] = useState<boolean>(true);
  const [showEmailLoginModal, setShowEmailLoginModal] =
    useState<boolean>(false);

  const navigate = useNavigate();

  // Get user data from localStorage
  const userDataString = localStorage.getItem("userData");
  const user: UserData | null = userDataString
    ? JSON.parse(userDataString)
    : null;

  const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
    requireAdmin,
    children,
  }) => {
    const { user } = useSelector((state: RootState) => state.emailAuth);
    const isAuthenticated = !!user;

    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }

    if (requireAdmin && (!user?.role || user?.role !== "admin")) {
      return <Navigate to="/" replace />;
    }
    return <>{children}</>;
  };

  return (
    <main className="grow dark:bg-gray-900 bg-[#FAFAFA]">
      {!user?.email ? (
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
        <>
          {/* Page header */}
          <div className="w-full">
            <EmailHeader />
          </div>

          {/* Main content with email sidebar */}
          <div className="flex flex-1 overflow-hidden">
            {/* Email Sidebar */}
            <EmailSidebar
              emailSidebarOpen={emailSidebarOpen}
              setEmailSidebarOpen={setEmailSidebarOpen}
            />

            {/* Main content */}
            <div className="flex-1 overflow-y-auto px-4 custom-scrollbar dark:bg-gray-900">
              {(() => {
                const location = useLocation();
                const path = location.pathname.split('/').pop() || '';

                if (path === 'account') return <EmailProfile />;
                if (path === 'newEmail') return <NewEmail />;
                if (path === 'admin') return (
                  <ProtectedRoute requireAdmin={true}>
                    <EmailDashboard />
                  </ProtectedRoute>
                );
                if (path === 'accounts') return (
                  <ProtectedRoute requireAdmin={true}>
                    <EmailUsers />
                  </ProtectedRoute>
                );
                if (path.startsWith('new/')) return (
                  <ProtectedRoute requireAdmin={true}>
                    <EmailNewUserWrapper />
                  </ProtectedRoute>
                );
                if (path === 'info') return (
                  <ProtectedRoute requireAdmin={true}>
                    <EmailUserProfile />
                  </ProtectedRoute>
                );
                if (path.match(/^\d+$/)) return <EmailContent />;

                // Default to inbox
                return <EmailInbox />;
              })()}
            </div>
          </div>
        </>
      )}
    </main>
  );
}

export default SysEmail;
