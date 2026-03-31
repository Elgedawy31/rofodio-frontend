import type { Workspace } from '@/features/workspaces/types';
import { DataTable, type TableColumn } from '@/shared/ui/DataTable';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { Button, Card, CardBody, CardHeader } from '@heroui/react';
import { Building2, DollarSign, Settings, Users } from 'lucide-react';
import React from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useGetPlanById, useGetWorkspacesByPlanId } from '../hooks';

//! Temporary interface that matches both Workspace and our usage

type LocalWorkspace = Omit<Workspace, 'billing'> & {
  billing?: {
    frequency: {
      stripePriceId: string;
    };
    period?: {
      start?: string;
      end?: string;
      invoice?: {
        id?: string;
        status?: string;
        url?: string;
        date?: string;
        paidAt?: string;
      };
    };
  };
};

export const PlanDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const plan = location.state?.plan;
  const { data: workspaces, isLoading, isError } = useGetWorkspacesByPlanId(id || '');

  // Only fetch plan by ID if not in location.state
  const { data: fetchedPlan, isLoading: isPlanLoading, isError: isPlanError } = useGetPlanById(id || '', { enabled: !plan });

  const currentPlan = plan || fetchedPlan;

  if (!currentPlan) {
    if (isPlanLoading) {
      return (
        <div className="flex flex-col items-center justify-center h-full gap-4">
          <LoadingSpinner size="lg" />
          <p className="text-gray-600">Loading plan details...</p>
        </div>
      );
    }

    if (isPlanError) {
      return (
        <div className="p-6">
          <div className="text-red-500">Failed to load plan data</div>
          <button onClick={() => navigate('/plans')} className="mt-4 text-blue-600 hover:underline">
            Back to Plans
          </button>
        </div>
      );
    }

    return (
      <div className="p-6">
        <div className="text-red-500">Plan data not found</div>
        <button onClick={() => navigate('/plans')} className="mt-4 text-blue-600 hover:underline">
          Back to Plans
        </button>
      </div>
    );
  }

  const handleBack = () => {
    navigate('/plans');
  };

  const handleEdit = () => {
    navigate(`/plans/${id}/edit`, { state: { plan: currentPlan } });
  };

  // Workspace table columns
  const workspaceColumns: TableColumn[] = [
    { key: 'select', label: '' },
    { key: 'name', label: 'Workspace' },
    // { key: 'capacity', label: 'Capacity' },
    { key: 'subscriptionDate', label: 'Subscription Date' },
    { key: 'billingCycle', label: 'Billing Cycle' },
    { key: 'payingDate', label: 'Paying Date' },
  ];

  const transformWorkspaceData = (workspaces: LocalWorkspace[]) => {
    return workspaces.map(ws => {
      // Handle subscription date (period.start or createdAt if period doesn't exist)
      const subscriptionDate = ws.billing?.period?.start
        ? new Date(ws.billing.period.start).toLocaleDateString()
        : new Date(ws.createdAt).toLocaleDateString();

      // Handle billing cycle (period.end - period.start)
      let billingCycle = 'N/A';
      if (ws.billing?.period?.start && ws.billing?.period?.end) {
        const start = new Date(ws.billing.period.start);
        const end = new Date(ws.billing.period.end);
        const diffMonths = (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
        billingCycle = `${diffMonths} month${diffMonths !== 1 ? 's' : ''}`;
      }

      // Handle paying date based on plan type (prepaid/postpaid)
      let payingDate = 'N/A';
      if (ws.billing?.period) {
        if (currentPlan.planType === 'prepaid') {
          payingDate = ws.billing.period.start ? new Date(ws.billing.period.start).toLocaleDateString() : 'N/A';
        } else {
          // postpaid
          payingDate = ws.billing.period.invoice?.date
            ? new Date(ws.billing.period.invoice.date).toLocaleDateString()
            : ws.billing.period.end
              ? new Date(ws.billing.period.end).toLocaleDateString()
              : 'N/A';
        }
      }

      return {
        id: ws.id,
        name: ws.name,
        // capacity: ws.members?.length || 0,
        subscriptionDate,
        billingCycle,
        payingDate,
      };
    });
  };

  const workspaceData = transformWorkspaceData(workspaces?.workspaces || []);

  return (
    <div className="p-6">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center space-x-2 mb-6">
        <button
          onClick={handleBack}
          className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors bg-transparent">
          Plan
        </button>
        <span className="text-gray-400">›</span>
        <span className="text-gray-900 dark:text-gray-100 font-medium">Plan Details</span>
      </div>

      {/* Plan Header */}
      <Card className="mb-6 dark:bg-gray-800/50">
        <CardHeader>
          <div className="flex justify-between w-full p-4">
            <div className=" flex items-center justify-center gap-4">
              <Settings className="w-7 h-7 text-gray-600 dark:text-gray-400" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{currentPlan.name}</h1>
            </div>
            <Button onClick={handleEdit} color="secondary" className="px-8 rounded-xl bg-indigo-900 text-medium">
              Edit
            </Button>
          </div>
        </CardHeader>
        <CardBody className="p-6 pt-0">
          <div className="">
            <p className="text-gray-600 dark:text-gray-400 mt-1 max-w-3xl">{currentPlan.description}</p>
            <div className="mt-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Type: </span>
              <span className="text-sm text-gray-600 dark:text-gray-400">{currentPlan.planType}</span>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <Card className="bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 p-3 rounded-none rounded-tl-[3rem] rounded-br-[3rem]">
          <CardBody>
            <div className="flex flex-col justify-center items-center">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-orange-100 dark:bg-orange-800 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Number of Subscriptions</p>
              </div>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{currentPlan.config?.global?.limits?.users || 0}</p>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800 p-3 rounded-none rounded-tl-[3rem] rounded-br-[3rem]">
          <CardBody>
            <div className="flex flex-col justify-center items-center">
              <div className="flex items-center space-x-3 ">
                <div className="w-10 h-10 bg-orange-100 dark:bg-orange-800 rounded-full flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Plan Price</p>
              </div>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{currentPlan.pricing?.paymentFrequency[0]?.price} $</p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Details Section */}
      <Card className="dark:bg-gray-800/50">
        <CardBody className="p-6">
          <div className="flex items-center space-x-2 mb-6">
            <div className="w-6 h-6 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center">
              <span className="text-sm">📋</span>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Details</h2>
          </div>

          <div className="space-y-4">
            {/* Users */}
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
              <span className="text-gray-700 dark:text-gray-300">{currentPlan.config?.global?.limits?.users || 0} Users</span>
            </div>

            {/* Access to core services */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
                <span className="text-gray-700 dark:text-gray-300">Access to core services:</span>
              </div>

              <div className="ml-4 space-y-3">
                {/* Email Service */}
                {currentPlan.config?.modules?.EMAILS && (
                  <div className="flex items-start space-x-2">
                    <div className="w-5 h-5 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mt-0.5">
                      <span className="text-orange-600 dark:text-orange-400 text-xs">✓</span>
                    </div>
                    <div>
                      <div className="text-gray-900 dark:text-gray-100 font-medium">Email Service</div>
                      <div className="text-gray-600 dark:text-gray-400 text-sm">
                        Up to {currentPlan.config.modules.EMAILS.limits?.maxEmails?.toLocaleString() || 0} emails/month -{' '}
                        {currentPlan.config.modules.EMAILS.limits?.storageQouta || 0} GB Storage
                      </div>
                    </div>
                  </div>
                )}

                {/* CRM */}
                {currentPlan.config?.modules?.CRM && (
                  <div className="flex items-start space-x-2">
                    <div className="w-5 h-5 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mt-0.5">
                      <span className="text-orange-600 dark:text-orange-400 text-xs">✓</span>
                    </div>
                    <div>
                      <div className="text-gray-900 dark:text-gray-100 font-medium">CRM</div>
                      <div className="text-gray-600 dark:text-gray-400 text-sm">
                        Store up to {currentPlan.config.modules.CRM.limits?.contacts?.toLocaleString() || 0} contacts
                      </div>
                    </div>
                  </div>
                )}

                {/* Messenger */}
                {currentPlan.config?.modules?.MESSENGER && (
                  <div className="flex items-start space-x-2">
                    <div className="w-5 h-5 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mt-0.5">
                      <span className="text-orange-600 dark:text-orange-400 text-xs">✓</span>
                    </div>
                    <div>
                      <div className="text-gray-900 dark:text-gray-100 font-medium">Messenger</div>
                      <div className="text-gray-600 dark:text-gray-400 text-sm">
                        Up to {currentPlan.config.modules.MESSENGER.limits?.retention || 0} days retention
                      </div>
                    </div>
                  </div>
                )}

                {/* Vault */}
                {currentPlan.config?.modules?.VAULT && (
                  <div className="flex items-start space-x-2">
                    <div className="w-5 h-5 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mt-0.5">
                      <span className="text-orange-600 dark:text-orange-400 text-xs">✓</span>
                    </div>
                    <div>
                      <div className="text-gray-900 dark:text-gray-100 font-medium">Vault</div>
                      <div className="text-gray-600 dark:text-gray-400 text-sm">
                        {currentPlan.config.modules.VAULT.limits?.storageQouta || 0} GB of secure storage - Internal file sharing
                      </div>
                    </div>
                  </div>
                )}

                {/* Meetings */}
                {currentPlan.config?.modules?.MEETINGS && (
                  <div className="flex items-start space-x-2">
                    <div className="w-5 h-5 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mt-0.5">
                      <span className="text-orange-600 dark:text-orange-400 text-xs">✓</span>
                    </div>
                    <div>
                      <div className="text-gray-900 dark:text-gray-100 font-medium">Meetings</div>
                      <div className="text-gray-600 dark:text-gray-400 text-sm">
                        Up to {currentPlan.config.modules.MEETINGS.limits?.minutes?.toLocaleString() || 0} minutes
                      </div>
                    </div>
                  </div>
                )}

                {/* Communication */}
                {currentPlan.config?.modules?.COMMUNICATION && (
                  <div className="flex items-start space-x-2">
                    <div className="w-5 h-5 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mt-0.5">
                      <span className="text-orange-600 dark:text-orange-400 text-xs">✓</span>
                    </div>
                    <div>
                      <div className="text-gray-900 dark:text-gray-100 font-medium">Communication</div>
                      <div className="text-gray-600 dark:text-gray-400 text-sm">
                        {currentPlan.config.modules.COMMUNICATION.limits?.callMinutes?.toLocaleString() || 0} call minutes,{' '}
                        {currentPlan.config.modules.COMMUNICATION.limits?.sms?.toLocaleString() || 0} SMS
                      </div>
                    </div>
                  </div>
                )}

                {/* Solaris */}
                {currentPlan.config?.modules?.SOLARIS && (
                  <div className="flex items-start space-x-2">
                    <div className="w-5 h-5 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mt-0.5">
                      <span className="text-orange-600 dark:text-orange-400 text-xs">✓</span>
                    </div>
                    <div>
                      <div className="text-gray-900 dark:text-gray-100 font-medium">Solaris</div>
                      <div className="text-gray-600 dark:text-gray-400 text-sm">
                        {currentPlan.config.modules.SOLARIS.limits?.tokens?.toLocaleString() || 0} tokens
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Custom domains */}
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
              <span className="text-gray-700 dark:text-gray-300">
                {currentPlan.config?.global?.limits?.domains || 0} custom domain{(currentPlan.config?.global?.limits?.domains || 0) !== 1 ? 's' : ''}{' '}
                per company
              </span>
            </div>

            {/* Role-based user management */}
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
              <span className="text-gray-700 dark:text-gray-300">Role-based user management</span>
            </div>

            {/* Email & chat support */}
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 bg-gray-400 rounded-full"></span>
              <span className="text-gray-700 dark:text-gray-300">Email & chat support</span>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Workspaces Section */}
      <Card className="mt-6 dark:bg-gray-800/50">
        <CardBody className="p-6">
          <div className="flex items-center space-x-2 mb-6">
            <Building2 className="w-6 h-6 text-gray-600 dark:text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Workspaces</h2>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full gap-4">
              <LoadingSpinner size="lg" />
              <p className="text-gray-600">Loading workspaces...</p>
            </div>
          ) : isError ? (
            <div className="py-8 text-center text-red-500">Error loading workspaces</div>
          ) : (
            <DataTable data={workspaceData} selectable={false} columns={workspaceColumns} actions={[]} pageSize={10} />
          )}
        </CardBody>
      </Card>
    </div>
  );
};
