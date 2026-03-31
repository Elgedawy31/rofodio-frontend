import { useEffect, Suspense, lazy } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { ProtectedRoute } from "./components/utils/protectedRoute";
import { mainPath } from "./types/constants";
import ServerUnavailablePage from "./pages/ServerUnavailablePage";
import "./css/style.css";
import KanbanRouteWrapper from "./lib/providers/KanbanRouteWrapper";
import ClientProviders from "./lib/providers/ClientProviders";
import { initOfflineQueue } from "./utils/offlineQueue";
import { useMessagesNotifications } from "@rofodio/utils/messages-notifications";
import { useSelector } from "react-redux";
import { RootState } from "./lib/stores/Store";
import FlowChart from "./pages/FlowCharts/FlowChart/FlowChart";
import FlowCharts from "./pages/FlowCharts/FlowCharts";
import KanbanTemplateDetails from "./pages/kanbanTemplates/KanbanTemplateDetails/KanbanTemplateDetails";
import NewKanbanTemplate from "./pages/kanbanTemplates/NewKanbanTemplate/NewKanbanTemplate";
import KanbanTemplates from "./pages/kanbanTemplates/kanbanTemplates";

// Lazy loaded components
const DashboardLayout = lazy(() => import("./components/layouts/DashboardLayout"));
const ProjectsMain = lazy(() => import("./pages/projects/ProjectsMain/ProjectsMain"));

const ProjectsDetails = lazy(() => import("./pages/projects/ProjectsDetails/ProjectsDetails"));
const EditProject = lazy(() => import("./pages/projects/EditProject/EditProject"));
const NewProject = lazy(() => import("./pages/projects/NewProject/NewProject"));
const AddMember = lazy(() => import("./pages/projects/Team/AddMember/AddMember"));
const MemberDetails = lazy(() => import("./pages/projects/Team/MemberDetails/MemberDetails"));
const NewJob = lazy(() => import("./pages/jobs/NewJob/NewJob"));
const EditJob = lazy(() => import("./pages/jobs/EditJob/EditJob"));
const JobDetails = lazy(() => import("./pages/jobs/JobDetails/JobDetails"));
const AddTransaction = lazy(() => import("./components/client/Transactions/AddTransaction"));
const MainKanban = lazy(() => import("./pages/tasks/MainKanban/MainKanban"));
const KanbanBoard = lazy(() => import("./pages/tasks/KanbanBoard"));

initOfflineQueue();

function App() {
    const { user } = useSelector((state: RootState) => state.auth);
    const { channels, groups, activeChat } = useSelector(
        (state: RootState) => state.chats
    );
    useMessagesNotifications(user, channels, groups, activeChat)

    return (
        <ClientProviders>
            {/* Remove KanbanSocketProvider from here */}
            <Suspense fallback={<LoadingSpinner />}>
                <Routes>

                    {/* Protected dashboard routes */}
                    <Route element={<ProtectedRoute />}>
                        <Route path={"/"} element={<DashboardLayout />}>
                            <Route path="flowCharts/new" element={<FlowChart />} />
                            <Route path="flowCharts/:id" element={<FlowChart />} />
                            <Route path="flowCharts" element={<FlowCharts />} />

                            <Route index element={<ProjectsMain />} />
                            <Route path="new" element={<NewProject />} />
                            <Route path=":id" element={<ProjectsDetails />} />
                            <Route path="edit/:id" element={<EditProject />} />
                            <Route path=":id/financial-record/new" element={<AddTransaction />} />

                            {/* Projects -> Team */}
                            <Route path=":id/team/members/new" element={<AddMember />} />
                            <Route path=":id/team/members/:memberId" element={<MemberDetails />} />

                            <Route path=":id/jobs/new" element={<NewJob />} />
                            <Route path=":id/jobs/:jobId" element={<JobDetails />} />
                            <Route path=":id/jobs/:jobId/edit" element={<EditJob />} />
                            <Route path=":id/jobs/:jobId/financial-record-jobs/new" element={<AddTransaction />} />


                            {/* Kanban routes are wrapped in a separate provider to manage socket connections */}
                            <Route element={<KanbanRouteWrapper />}>
                                <Route path="kanban" element={<MainKanban />} />
                                <Route path="kanban/board" element={<KanbanBoard />} />
                                
                                {/* Kanban Templates */}
                                <Route path="kanban/templates" element={<KanbanTemplates />} />
                                <Route path="kanban/templates/new" element={<NewKanbanTemplate />} />
                                <Route path="kanban/templates/:id" element={<KanbanTemplateDetails />} />
                                
                                {/* Catch all route - Redirect to 404 */}
                                <Route path="*" element={<Navigate to="/404" replace />} />
                            </Route>

                            <Route path="server-unavailable" element={<ServerUnavailablePage />} />
                            {/* Catch all route - Redirect to 404 */}
                            <Route path="*" element={<Navigate to="/404" replace />} />
                        </Route>
                    </Route>
                    {/* Catch all route - Redirect to 404 */}
                    <Route path="*" element={<Navigate to="/404" replace />} />
                </Routes>
            </Suspense>
        </ClientProviders>
    );
}

export default App;
