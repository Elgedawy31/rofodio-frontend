import { Suspense, lazy, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { ProtectedRoute } from "./components/utils/protectedRoute";
import "./css/style.css";
import EditLocation from "./pages/locations/EditLocation/EditLocation";
import EditProcedure from "./pages/editProcedure/EditProcedure";
import ScrollToTop from "./components/client/ScrollToTop/ScrollToTop";
import { mainPath } from "./types/constants";
import DashboardLayout from "./components/layouts/DashboardLayout";
import ClientProviders from "./lib/providers/ClientProviders";
import { signIn } from "@rofodio/store/auth-slice";
import { useMessagesNotifications } from "@rofodio/utils/messages-notifications";
import "@/css/flow.css";

// Lazy load components
const Signin = lazy(() => import("@rofodio/ui/signin"));
const Automation = lazy(() => import("./pages/automation/Automation"));
const NewProcedure = lazy(() => import("./pages/newProcedure/NewProcedure"));
const NewCategory = lazy(() => import("./pages/categories/NewCategory/NewCategory"));
const CategoryDetails = lazy(() => import("./pages/categories/CategoryDetails/CategoryDetails"));
const Contacts = lazy(() => import("./pages/contacts/Contacts"));
const ContactDetails = lazy(() => import("./pages/contacts/contactDetails/ContactDetails"));
const LocationDetails = lazy(() => import("./pages/locations/LocationDetails/LocationDetails"));
const NewLocation = lazy(() => import("./pages/locations/NewLocation/NewLocation"));
const NewMilestone = lazy(() => import("./pages/milestones/NewMilestone/NewMilestone"));
const MilestoneDetails = lazy(() => import("./pages/milestones/MilestoneDetails/MilestoneDetails"));
const AddNewFinancialRecord = lazy(
  () => import("./pages/contacts/contactDetails/FinancialTab/components/AddNewFinancialRecord")
);
const NewStatus = lazy(() => import("./pages/status/NewStatus/NewStatus"));
const StatusDetails = lazy(() => import("./pages/status/StatusDetails/StatusDetails"));
const NewTag = lazy(() => import("./pages/tags/NewTag/NewTag"));
const TagDetails = lazy(() => import("./pages/tags/TagDetails/TagDetails"));
const ServerUnavailablePage = lazy(() => import("./pages/ServerUnavailablePage"));
import SequenceDetails from "./pages/sequenceDetails/SequenceDetails";
import { loginEmailUser } from '@rofodio/store/email-auth--slice'
import { useSelector } from "react-redux";
import { RootState } from "./lib/stores/Store";

// This is the main component that includes all providers
function App() {

  const { user } = useSelector((state: RootState) => state.auth);
  const { channels, groups, activeChat } = useSelector(
    (state: RootState) => state.chats
  );

  useMessagesNotifications(user, channels, groups, activeChat)

  return (
    <ClientProviders>
      <ScrollToTop />
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* unprotected routes without layout */}
          <Route path="/signin" element={<Signin signIn={signIn} loginEmailUser={loginEmailUser} />} />

          {/* Protected dashboard routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<DashboardLayout />}>
              <Route index element={<Navigate to={mainPath} />} />

              <Route path="server-unavailable" element={<ServerUnavailablePage />} />

              {/* Contacts */}
              <Route path="contacts" element={<Contacts />} />
              <Route path="contacts/:id" element={<ContactDetails />} />
              <Route path="contacts/:id/financial-record/new" element={<AddNewFinancialRecord />} />

              {/* Locations */}
              <Route path="locations/new" element={<NewLocation />} />
              <Route path="locations/:id" element={<LocationDetails />} />
              <Route path="locations/edit/:id" element={<EditLocation />} />
              {/* Automation */}
              <Route path="automation">
                <Route index element={<Automation />} />
                {/* procedures pages */}
                <Route path="procedures/new" element={<NewProcedure />} />
                <Route path="procedures/:id" element={<EditProcedure />} />
                {/* Sequences pages */}
                <Route path="sequences/:id" element={<SequenceDetails />} />
                {/* milestones pages */}
                <Route path="milestones/new" element={<NewMilestone />} />
                <Route path="milestones/:id" element={<MilestoneDetails />} />
                {/* tags pages */}
                <Route path="tags/new" element={<NewTag />} />
                <Route path="tags/:id" element={<TagDetails />} />
                {/* status pages */}
                <Route path="status/new" element={<NewStatus />} />
                <Route path="status/:id" element={<StatusDetails />} />
                {/* categories pages */}
                <Route path="categories/new" element={<NewCategory />} />
                <Route path="categories/:id" element={<CategoryDetails />} />

                {/* Catch all routes - Redirect to 404 */}
                <Route path="*" element={<Navigate to="/404" replace />} />
              </Route>

              {/* Catch all routes - Redirect to 404 */}
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Route>
          </Route>

          {/* <Route path="/404" element={<NotFound />} /> */}
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Suspense>
    </ClientProviders>
  );
}

// This version is for federation - without the providers that might conflict
export function AppWithoutProviders() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* Public routes */}
          <Route path="/signin" element={<Signin signIn={signIn} loginEmailUser={loginEmailUser} />} />

          {/* Protected dashboard routes */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<DashboardLayout />}>
              <Route index element={<Navigate to={mainPath} />} />

              <Route path="server-unavailable" element={<ServerUnavailablePage />} />

              {/* Contacts */}
              <Route path="contacts" element={<Contacts />} />
              <Route path="contacts/:id" element={<ContactDetails />} />
              <Route path="contacts/:id/financial-record/new" element={<AddNewFinancialRecord />} />

              {/* Locations */}
              <Route path="locations/new" element={<NewLocation />} />
              <Route path="locations/:id" element={<LocationDetails />} />
              <Route path="locations/edit/:id" element={<EditLocation />} />
              {/* Automation */}
              <Route path="automation">
                <Route index element={<Automation />} />
                {/* procedures pages */}
                <Route path="procedures/new" element={<NewProcedure />} />
                <Route path="procedures/:id" element={<EditProcedure />} />
                {/* Sequences pages */}
                <Route path="sequences/:id" element={<SequenceDetails />} />
                {/* milestones pages */}
                <Route path="milestones/new" element={<NewMilestone />} />
                <Route path="milestones/:id" element={<MilestoneDetails />} />
                {/* tags pages */}
                <Route path="tags/new" element={<NewTag />} />
                <Route path="tags/:id" element={<TagDetails />} />
                {/* status pages */}
                <Route path="status/new" element={<NewStatus />} />
                <Route path="status/:id" element={<StatusDetails />} />
                {/* categories pages */}
                <Route path="categories/new" element={<NewCategory />} />
                <Route path="categories/:id" element={<CategoryDetails />} />

                {/* Catch all routes - Redirect to 404 */}
                <Route path="*" element={<Navigate to="/404" replace />} />
              </Route>

              {/* Catch all routes - Redirect to 404 */}
              <Route path="*" element={<Navigate to="/404" replace />} />
            </Route>
          </Route>

          {/* <Route path="/404" element={<NotFound />} /> */}
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

// Default export for standalone use
export default App;

// Named export for federation
export { AppWithoutProviders as crm };
