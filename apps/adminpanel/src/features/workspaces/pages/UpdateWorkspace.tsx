import { AdminInfoCard, UpdateSelectedPlanCard, WorkspaceInfoCard } from '@/features/workspaces/components';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { Card, CardBody } from '@heroui/react';
import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useParams } from 'react-router-dom';
import { useWorkspace } from '../hooks';
import useUpdateWorkspace from '../hooks/useUpdateWorkspace';
import type { WorkspaceAdmin } from '../types';
import type { BillingFrequency } from '../types/billing';

interface WorkspaceData {
  name: string;
  domain: string;
  phoneNumber: string;
  country: string;
  city: string;
  logo: string;
}

const UpdateWorkspace = () => {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const { data: workspaceData, isLoading, error, isError } = useWorkspace(workspaceId!);
  const updateWorkspaceMutation = useUpdateWorkspace(workspaceId!);

  useEffect(() => {
    if (isError && error) {
      toast.error(error?.message || 'Failed to load workspace');
    }
  }, [isError, error]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (!workspaceData) {
    return (
      <div className="p-6">
        <Card className="bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700">
          <CardBody>
            <p className="text-gray-600 dark:text-gray-400">Workspace not found.</p>
          </CardBody>
        </Card>
      </div>
    );
  }
  // Transform API data to component format
  const transformedWorkspaceData: WorkspaceData = {
    name: workspaceData.name,
    domain: workspaceData.domains?.join(', ') || '',
    phoneNumber: workspaceData.phoneNumber || '',
    country: workspaceData.country,
    city: `${workspaceData.city}${workspaceData.state ? ', ' + workspaceData.state : ''}`,
    logo: workspaceData.logo || '',
  };

  const transformedAdminData: WorkspaceAdmin = {
    fullName: workspaceData.admin?.fullName || workspaceData.workspaceAdmin?.fullName || '',
    email: workspaceData.admin?.email || workspaceData.workspaceAdmin?.email || '',
    phoneNumber: workspaceData.workspaceAdmin?.phoneNumber || workspaceData.phoneNumber || '',
    country: workspaceData.workspaceAdmin?.country || workspaceData.country,
    city: workspaceData.workspaceAdmin?.city || workspaceData.city,
    password: workspaceData.workspaceAdmin?.password || workspaceData.password,
  };

  // Breadcrumb items
  const breadcrumbItems = [
    { label: 'Workspaces', href: '/workspaces' },
    { label: 'Workspace details', href: `/workspaces/${workspaceId}` },
    { label: 'Update Workspace', isActive: true },
  ];

  const handleChangePlan = (planId: string, billingFrequency: BillingFrequency) => {
    updateWorkspaceMutation.mutate({
      plan: planId,
      billing: {
        frequency: billingFrequency,
      },
    } as any);
  };
  console.log(workspaceData.admin?.fullName);
  return (
    <div className="p-6 space-y-6">
      {/* Breadcrumb Navigation */}
      <Breadcrumb items={breadcrumbItems} className="mb-2" />

      {/* Page Title */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{workspaceData.name}</h1>
      </div>

      {/* Workspace Information Card */}
      <WorkspaceInfoCard workspaceData={transformedWorkspaceData} workspaceId={workspaceId!} originalWorkspace={workspaceData} />

      {/* Admin Information Card */}
      <AdminInfoCard adminData={transformedAdminData} workspaceId={workspaceId!} />

      {/* Selected Plan Card */}
      <UpdateSelectedPlanCard
        onChangePlan={handleChangePlan}
        planData={workspaceData.plan}
        isUpdating={updateWorkspaceMutation.isPending}
        stripeId={workspaceData.billing?.frequency.stripePriceId}
      />
    </div>
  );
};

export default UpdateWorkspace;
