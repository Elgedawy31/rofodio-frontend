import { Switch } from '@heroui/react';
import { Edit, Grid, List, Settings, SquareChartGantt, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { useDeletePlan, useTogglePlanStatus } from '../hooks';

import { DataTable, type TableAction, type TableColumn } from '@/shared/ui/DataTable';
import UniPagination from '@/shared/ui/UniPagination';
import toast from 'react-hot-toast';
import { PlanGridCard } from '../components';
import { useGetPlans } from '../hooks';
import type { Plan } from '../types/plan';

export const PlansPage: React.FC = () => {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [selectedPlans, setSelectedPlans] = useState<string[]>([]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(4);

  const { data, isLoading, error, isError } = useGetPlans({
    page: currentPage,
    limit: pageSize,
  });
  const { mutate: togglePlanStatus, status: toggleStatus } = useTogglePlanStatus({ page: currentPage, limit: pageSize });
  const isToggling = toggleStatus === 'pending';
  const { mutate: deletePlan } = useDeletePlan();

  // Show error toast when there's an error
  useEffect(() => {
    if (isError && error) {
      toast.error(error?.message || 'Failed to load workspaces');
    }
  }, [isError, error]);

  if (isLoading)
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <LoadingSpinner size="lg" />
        <p className="text-gray-600">Loading plans...</p>
      </div>
    );

  if (error || !data?.plans) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <p className="text-gray-600">Error Loading plans!</p>
      </div>
    );
  }

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Prepare pagination data for UniPagination component
  const paginationData = data?.meta
    ? {
        total: data.meta.count,
        page: data.meta.page,
        limit: data.meta.limit,
        pages: data.meta.totalPages,
      }
    : {
        total: 0,
        page: 1,
        limit: pageSize,
        pages: 1,
      };

  const columns: TableColumn[] = [
    {
      key: 'name',
      label: 'Plan Name',
      render: (item: Plan) => <span className="font-medium text-gray-900 dark:text-gray-100">{item.name}</span>,
    },
    {
      key: 'description',
      label: 'Description',
      render: (item: Plan) => <span className="text-gray-600 dark:text-gray-300">{item.description}</span>,
    },
    {
      key: 'price',
      label: 'Price',
      render: (item: Plan) => (
        <span className="text-gray-900 dark:text-gray-100">
          {item.pricing.paymentFrequency[0]?.price ?? 'N/A'}
          {` USD`}
        </span>
      ),
    },
    {
      key: 'users',
      label: 'Users',
      render: (item: Plan) => <span className="text-gray-900 dark:text-gray-100">{item.config?.global?.limits?.users || '350'}</span>,
    },
    {
      key: 'planType',
      label: 'type',
      render: (item: Plan) => <span className="text-gray-900 dark:text-gray-100">{item.planType}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (item: Plan) => (
        <div className="flex items-center gap-2">
          <span className={`text-sm w-16 ${item.isActive ? 'text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}`}>
            {item.isActive ? 'Active' : 'Inactive'}
          </span>
          <Switch
            isSelected={item.isActive}
            onValueChange={() => togglePlanStatus({ id: item._id, isActive: !item.isActive })}
            color="secondary"
            size="sm"
            isDisabled={isToggling}
          />
        </div>
      ),
    },
  ];

  const actions: TableAction[] = [
    {
      key: 'manage',
      label: 'Manage',
      icon: <SquareChartGantt className="w-4 h-4" />,
      onAction: (plan: Plan) => handleManagePlan(plan._id),
    },
    {
      key: 'edit',
      label: 'Edit',
      icon: <Edit className="w-4 h-4" />,
      onAction: (plan: Plan) => handleEditPlan(plan._id),
    },
    {
      key: 'delete',
      label: 'Delete',
      icon: <Trash2 className="w-4 h-4" />,
      color: 'danger',
      onAction: (plan: Plan) => deletePlan(plan._id),
    },
  ];

  const handleManagePlan = (id: string) => {
    const plan = data.plans.find(p => p._id === id);
    navigate(`/plans/${id}`, { state: { plan } });
  };

  const handleEditPlan = (id: string) => {
    const plan = data.plans.find(p => p._id === id);
    navigate(`/plans/${id}/edit`, { state: { plan } });
  };

  // Transform plans data to include id field for DataTable
  const transformedPlans = (data.plans || []).map(plan => ({
    ...plan,
    id: plan._id, // DataTable expects 'id' field for selection
  }));

  return (
    <div className="p-6 ">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 ">
        <div className="flex items-center gap-2">
          <Settings className="w-6 h-6 text-gray-600 dark:text-gray-200" />
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-200">Plan</h1>
        </div>
        <button
          onClick={() => navigate('/plans/create')}
          className="bg-indigo-900 hover:bg-purple-900 text-white px-6 py-2.5 rounded-xl font-medium transition-colors">
          Create Plan
        </button>
      </div>

      {/* View Toggle */}
      <div className="flex justify-end mb-6">
        <div className="flex border border-gray-300 dark:border-gray-400 rounded-lg overflow-hidden bg-white ">
          <button
            onClick={() => setViewMode('list')}
            className={`p-2.5 transition-colors ${viewMode === 'list' ? 'bg-gray-100 text-gray-900 dark:bg-gray-600 dark:text-gray-200' : 'bg-white text-gray-500 hover:bg-gray-50'}`}>
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2.5 transition-colors ${viewMode === 'grid' ? 'bg-gray-100 text-gray-900 dark:bg-gray-600 dark:text-gray-200' : 'bg-white text-gray-500 hover:bg-gray-50'}`}>
            <Grid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'list' ? (
        <DataTable
          data={transformedPlans}
          columns={columns}
          actions={actions}
          isLoading={isLoading}
          selectable={true}
          selectedItems={selectedPlans}
          onSelectionChange={setSelectedPlans}
          emptyContent="No plans found!"
          pageSize={pageSize || 5}
          totalItems={data?.meta?.count || 0 || 10}
          currentPage={currentPage}
          onPageChange={setCurrentPage}
          showCheckbox={true}
          className="bg-white dark:bg-gray-800 dark:text-gray-200 rounded-lg border dark:border-gray-600 p-3"
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(data.plans || []).map(plan => (
              <PlanGridCard
                key={plan._id}
                id={plan._id}
                name={plan.name}
                badge={plan.planType}
                description={plan.description}
                price={`${plan.pricing.paymentFrequency[0]?.price ?? 0} USD`}
                users={plan.config?.global?.limits?.users || 0}
                status={plan.isActive ? 'Active' : 'Inactive'}
                onToggleStatus={id => togglePlanStatus(id)}
                isToggling={isToggling}
                onManage={id => handleManagePlan(id)}
              />
            ))}
          </div>
          {/* Pagination */}
          <UniPagination
            pagination={paginationData}
            onPageChange={handlePageChange}
            className="mt-6"
            showControls={true}
            size="md"
            variant="flat"
            color="primary"
          />
        </>
      )}
    </div>
  );
};
