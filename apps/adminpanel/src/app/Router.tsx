import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedLayout } from '@/shared/ui/layout/ProtectedLayout';
import { UsersPage } from '@/features/users/pages/UsersPage';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { WorkspacesPage } from '@/features/workspaces/pages/WorkspacesPage';
import { WorkspaceBillingPage } from '@/features/workspaces/pages/WorkspaceBillingPage';
import { WorkspaceDetailsPage } from '@/features/workspaces/pages/WorkspaceDetailsPage';
import { BillingPage } from '@/features/billing/pages';
import { BillingDetailsPage } from '@/features/billing/pages';
import { PlansPage } from '@/features/plans/pages';
import { PlanDetailsPage } from '@/features/plans/pages';
import { CreateUpdatePlanPage } from '@/features/plans/pages';
import { SupportPage } from '@/features/support/pages/SupportPage';
import { TicketDetails } from '@/features/support/pages/TicketDetails';
import { SettingsPage } from '@/features/settings/pages/SettingsPage';
import RoleDetailsPage from '@/features/users/pages/RoleDetailsPage';
import RoleEditPage from '@/features/users/pages/RoleEditPage';
import NewUserPage from '@/features/users/pages/NewUserPage';
import UserDetailsPage from '@/features/users/pages/UserDetailsPage';
import Signin from '@/features/auth/pages/Signin';
import { CreateWorkspace } from '@/features/workspaces/pages/CreateWorkspace';
import UpdateWorkspace from '@/features/workspaces/pages/UpdateWorkspace';

export const router = createBrowserRouter(
  [
    {
      path: '/signin',
      element: <Signin />,
    },
    {
      path: '/',
      element: <Navigate to="/dashboard" replace />,
    },
    {
      path: '/',
      element: <ProtectedLayout />,
      children: [
        {
          path: 'dashboard',
          element: <DashboardPage />,
        },
        {
          path: 'workspaces',
          element: <WorkspacesPage />,
        },
        {
          path: 'workspaces/new',
          element: <CreateWorkspace />,
        },
        {
          path: 'workspaces/:workspaceId',
          element: <WorkspaceDetailsPage />,
        },
        {
          path: 'workspaces/:workspaceId/update',
          element: <UpdateWorkspace />,
        },
        {
          path: 'workspaces/:workspaceId/billing',
          element: <WorkspaceBillingPage />,
        },
        {
          path: 'users',
          element: <UsersPage />,
        },
        {
          path: 'users/new',
          element: <NewUserPage />,
        },
        {
          path: 'users/:userId',
          element: <UserDetailsPage />,
        },
        {
          path: 'users/roles/:roleId',
          element: <RoleDetailsPage />,
        },
        {
          path: 'users/roles/:roleId/edit',
          element: <RoleEditPage />,
        },
        {
          path: 'billing',
          element: <BillingPage />,
        },
        {
          path: 'billing/:invoiceId',
          element: <BillingDetailsPage />,
        },
        {
          path: 'plans',
          element: <PlansPage />,
        },
        {
          path: 'plans/create',
          element: <CreateUpdatePlanPage />,
        },
        {
          path: 'plans/:id/edit',
          element: <CreateUpdatePlanPage />,
        },
        {
          path: 'plans/:id',
          element: <PlanDetailsPage />,
        },
        {
          path: 'support',
          element: <SupportPage />,
        },
        {
          path: 'support/:ticketId',
          element: <TicketDetails />,
        },
        {
          path: 'settings',
          element: <SettingsPage />,
        },
      ],
    },
  ],
  {
    basename: import.meta.env.VITE_BASE || '/',
  }
);
