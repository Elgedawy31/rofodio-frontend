import { WorkspaceBillingTab, WorkspaceOverviewTab, WorkspacesPlaningTab, WorkspaceUsersTab } from '@/features/workspaces/components';
import { Breadcrumb } from '@/shared/ui/Breadcrumb';
import CustomTabs from '@/shared/ui/CustomTabs';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { Avatar, Button, Card, CardBody } from '@heroui/react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { useWorkspace } from '../hooks';

export const WorkspaceDetailsPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { workspaceId } = useParams<{ workspaceId: string }>();

  const navigate = useNavigate();
  const { data: workspaceData, isLoading, error, isError } = useWorkspace(workspaceId!);

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: 'Members' },
    { id: 'plan', label: 'Plan' },
    { id: 'billing', label: 'Billing' },
  ];

  const renderTabContent = () => {
    if (!workspaceData) return null;

    switch (activeTab) {
      case 'overview':
        return <WorkspaceOverviewTab workspaceData={workspaceData} />;
      case 'users':
        return <WorkspaceUsersTab users={workspaceData.members || []} />;
      case 'plan':
        return <WorkspacesPlaningTab />;
      case 'billing':
        return <WorkspaceBillingTab billingData={workspaceData.billing} />;
      default:
        return <WorkspaceOverviewTab workspaceData={workspaceData} />;
    }
  };
  // Breadcrumb items
  const breadcrumbItems = [
    { label: 'Workspaces', href: '/workspaces' },
    { label: 'Workspace details', href: `/workspaces/${workspaceId}`, isActive: true },
  ];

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

  return (
    <div className="p-6 space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb items={breadcrumbItems} className="mb-2" />

      {/* Header */}
      <div className="flex justify-between items-start p-4 border-1 border-[#52525324] rounded-2xl">
        <div className="flex items-center gap-4">
          <Avatar src={workspaceData.logo} name={workspaceData.name} size="lg" className="w-16 h-16" />
          <div>
            <h1 className="text-base font-bold text-gray-900 dark:text-white">{workspaceData.name}</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">Created date: {new Date(workspaceData.createdAt).toLocaleDateString()}</p>
            {/* <div className="flex items-center gap-2 mt-1">
              <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                {workspaceData.status}
              </span>
            </div> */}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onPress={() => navigate('update')}
            className="bg-[#14004A] px-4 dark:bg-[#6B5CA9] text-white hover:bg-[#14004A]/90 dark:hover:bg-[#6B5CA9]/90 text-base  font-[400]">
            Update
          </Button>
        </div>
      </div>

      {/* Custom Tabs */}
      <CustomTabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab}>
        {renderTabContent()}
      </CustomTabs>
    </div>
  );
};
