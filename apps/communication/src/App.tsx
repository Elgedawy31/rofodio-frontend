import React, { useEffect, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useThemeProvider } from "host/theme-context";
import Layout from "@rofodio/ui/layout";
import AccessDeniedFullback from '@rofodio/ui/access-denied-fallback'
import Dashboard from "./pages/dashboard/Dashboard";
import Calls from "./pages/calls/Calls";
import CallsDetails from "./pages/calls/CallDetails";
import Contacts from "./pages/contacts/Contacts";
import AddContact from "./pages/contacts/AddContact";
import Inbox from "./pages/inbox/Inbox";
import Scheduled from "./pages/inbox/Scheduled";
import Deleted from "./pages/inbox/Deleted";
import SystemNumbers from "./pages/system-numbers/SystemNumbers";

import AddNumber from "./pages/system-numbers/AddNumber";
import NewSms from "./pages/inbox/NewSms";
import NewSMSTemplate from "./pages/templates/NewSMSTemplate";
import Signin from "./pages/Signin";
import TrackingMessages from "./pages/tracking/TrackingMessages";
import SMSTemplate from "./pages/templates/SMSTemplate";
import ContactDetails from "./pages/contacts/ContactDetails";
import AddGroup from "./pages/contacts/AddGroup";
import GroupDetails from "./pages/contacts/GroupDetails";
import VoiceMail from "./pages/voice-mail/VoiceMail";
import VoiceMailDetails from "./pages/voice-mail/VoiceMailDetails";
import { useDispatch as useReduxDispatch, useSelector } from "react-redux";
import Cookies from "js-cookie";
import { Provider } from "react-redux";
import store, { AppDispatch, RootState } from "./store/store";
import ToastProvider from "@rofodio/ui/toast-provider";
import { HeroUIProvider } from "@heroui/react";
// css 
import './index.css'
import "./css/style.css";

import LoadingSpinner from "@rofodio/ui/loading-spinner";
import ProtectedRoute from "@rofodio/ui/protectedRoute";
import { signIn, initializeUser, getAllUsers } from "@rofodio/store/auth-slice";
import { useMessagesNotifications } from "@rofodio/utils/messages-notifications";

import { loginEmailUser } from '@rofodio/store/email-auth--slice'
import 'rsuite/DatePicker/styles/index.css';
import "./css/dark-mode-overrides.css"
import { CustomProvider } from "rsuite";
import SmsGuardForm from "./partials/inbox/SmsGuardForm";
import SmsGuard from "./partials/inbox/SmsGuard";
// Use throughout your app instead of plain `useDispatch`
const useDispatch = () => useReduxDispatch<AppDispatch>();

function App() {
  const dispatch = useDispatch();
  const { user, status } = useSelector((state: RootState) => state.auth);
  const { channels, groups, activeChat } = useSelector(
    (state: RootState) => state.chats
  );
  useEffect(() => {
    const token = Cookies.get("token");
    if (token) {
      dispatch(initializeUser());
      dispatch(getAllUsers());
    }
  }, [dispatch]);

  useMessagesNotifications(user, channels, groups, activeChat)
  if (
    !user?.id && status === 'loading'
  ) {
    return <LoadingSpinner />
  }
  return (
    <>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/signin" element={<Signin signIn={signIn} loginEmailUser={loginEmailUser} />} />

          {user?.workspaceData?.twilio?.accountSid ? (
            <Route
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/" element={<Dashboard />} />
              <Route path="/communication" element={<Dashboard />} />
              <Route path="/calls" element={<Calls />} />
              <Route path="/calls/:id" element={<CallsDetails />} />
              <Route path="/contacts" element={<Contacts />} />
              <Route path="/contacts/:id" element={<ContactDetails />} />
              <Route path="/contacts/new" element={<AddContact />} />
              <Route path="/contacts/add-group" element={<AddGroup />} />
              <Route path="/group-details/:id" element={<GroupDetails />} />
              <Route path="/sms" element={<SmsGuard />} >
                {/* <Route path="/sms/guard" element={<SmsGuardForm />} /> */}
                <Route path="new-sms" element={<NewSms />} />
                <Route path="inbox" element={<Inbox />} />
                <Route path="scheduled" element={<Scheduled />} />
                <Route path="template/create" element={<NewSMSTemplate />} />
                <Route path="template" element={<SMSTemplate />} />
                <Route path="tracking" element={<TrackingMessages />} />
              </Route>
              {/* <Route path="/sms/deleted" element={<Deleted />} /> */}
              <Route path="/system-numbers" element={<SystemNumbers />} />
              <Route path="/system-numbers/add-number" element={<AddNumber />} />
              <Route path="/voice-mail" element={<VoiceMail />} />
              <Route path="/voice-mail/:id" element={<VoiceMailDetails />} />
              {/* Catch all route - Redirect to 404 */}
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Route>
          ) : (
            <Route path="*" element={<AccessDeniedFullback
              reason="Twilio Configuration Required"
              description="Your workspace requires a valid Twilio emergency address to access communication features. Please create a support ticket or contact your administrator to complete the Twilio setup before using this application."
            />} />
          )}
          {/* Catch all route - Redirect to 404 */}
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

function CustomProviderWrapper({ children }: { children: React.ReactNode }) {
  const { currentTheme } = useThemeProvider();
  const validTheme = ['light', 'dark', 'high-contrast'].includes(currentTheme)
    ? currentTheme as 'light' | 'dark' | 'high-contrast'
    : undefined;

  return <CustomProvider theme={validTheme}>{children}</CustomProvider>;
}

function AppWrapper() {
  return (
    <Provider store={store}>
      <HeroUIProvider>
        <CustomProviderWrapper>
          <App />
        </CustomProviderWrapper>
        <ToastProvider />
      </HeroUIProvider>
    </Provider>
  );
}

export default AppWrapper;
