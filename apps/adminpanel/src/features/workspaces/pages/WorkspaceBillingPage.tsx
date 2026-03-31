import { useState } from 'react';
// import { useParams } from 'react-router-dom';
import { Card, CardBody, CardHeader } from '@heroui/react';
import { StatsCard } from '@/features/dashboard/components/StatsCard';
import { PlanCard } from '@/shared/ui/PlanCard';
import { InvoiceCard } from '@/shared/ui/InvoiceCard';
import { DataTable } from '@/shared/ui/DataTable';
import type { TableColumn, TableAction } from '@/shared/ui/DataTable';
import { billingHistoryData, overdueInvoicesData, plansData, statsData, upcomingInvoicesData } from '../services/example';
import DateRangeSelector from '@/shared/ui/DateRangeSelector';
import SearchFilterBar from '@/features/billing/components/SearchFilterbar';

export const WorkspaceBillingPage = () => {
  // const { workspaceId } = useParams();
  const [searchTerm, setSearchTerm] = useState('');

  // Table columns for billing history
  const columns: TableColumn[] = [
    { key: 'invoiceNumber', label: 'Invoices', sortable: true },
    { key: 'plan', label: 'Plan', sortable: true },
    { key: 'customer', label: 'Customer', sortable: true },
    { key: 'date', label: 'Date', sortable: true },
    { key: 'amount', label: 'Amount', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
  ];

  // Table actions
  const actions: TableAction[] = [
    {
      key: 'view',
      label: 'View Invoice',
      onAction: item => console.log('View invoice:', item.invoiceNumber),
    },
    {
      key: 'download',
      label: 'Download PDF',
      onAction: item => console.log('Download invoice:', item.invoiceNumber),
    },
  ];

  const handleRangeChange = (range: { startDate: string; endDate: string }) => {
    console.log('Selected Range:', range);
  };

  return (
    <div className="p-6 space-y-6 m-6 border dark:border-gray-600 rounded-3xl bg-white dark:bg-gray-800">
      {/* Header */}
      <div className="mb-8 flex justify-between">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Workspace Billing</h1>
        <DateRangeSelector onChange={handleRangeChange} />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => (
          <StatsCard key={index} title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} />
        ))}
      </div>

      {/* Plans Section */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plansData.map((plan, index) => (
            <PlanCard
              key={index}
              name={plan.name}
              price={plan.price}
              period={plan.period}
              description={plan.description}
              isActive={plan.isActive}
              onUpgrade={() => console.log('Upgrade to', plan.name)}
            />
          ))}
        </div>
      </div>

      {/* Billing History */}
      <Card className="dark:bg-gray-800/50 shadow-none">
        <CardHeader className="flex justify-between items-center">
          <h2 className="text-2xl font-semibold">Billing History</h2>
          <div className="flex items-center gap-3">
            <SearchFilterBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
          </div>
        </CardHeader>
        <CardBody>
          <DataTable
            data={billingHistoryData}
            columns={columns}
            actions={actions}
            selectable={false}
            emptyContent="No billing records found"
            pageSize={10}
          />
        </CardBody>
      </Card>

      {/* Upcoming and Overdue Invoices */}
      <div className="mt-0">
        {/* Upcoming Invoices */}
        <Card className="dark:bg-gray-800/50 shadow-none">
          <CardHeader>
            <h2 className="text-2xl font-semibold">Upcoming Invoices</h2>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border dark:border-gray-600 p-4 rounded-2xl">
              {upcomingInvoicesData.map(invoice => (
                <InvoiceCard
                  key={invoice.id}
                  workspaceName={invoice.workspaceName}
                  planName={invoice.planName}
                  amount={invoice.amount}
                  dueDate={invoice.dueDate}
                  isOverdue={false}
                />
              ))}
            </div>
          </CardBody>
        </Card>

        {/* Overdue Invoices */}
        <Card className="dark:bg-gray-800/50 shadow-none">
          <CardHeader>
            <h2 className="text-2xl font-semibold">Overdue Invoices</h2>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border dark:border-gray-600 p-4 rounded-2xl">
              {overdueInvoicesData.map(invoice => (
                <InvoiceCard
                  key={invoice.id}
                  workspaceName={invoice.workspaceName}
                  planName={invoice.planName}
                  amount={invoice.amount}
                  dueDate={invoice.dueDate}
                  isOverdue={true}
                />
              ))}
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
