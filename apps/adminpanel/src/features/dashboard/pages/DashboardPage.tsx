import { useMemo, useState } from 'react';
import { DollarSign, Building2, Flag } from 'lucide-react';
import { StatsCard } from '../components/StatsCard';
import { TicketsTable } from '../components/TicketsTable';
import { BillingSummary, type BillingStat } from '../components/BillingSummary';
import { UpcomingInvoices } from '../components/UpcomingInvoices';
import useDashboard from '../services/useDashboard';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { useWorkspaces } from '@/features/workspaces/hooks';
import { useTickets } from '@/features/support/hooks';

export const DashboardPage = () => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 86400 * 30 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
  });

  const billingParams = useMemo(
    () => ({
      created_gte: Math.floor(new Date(dateRange.startDate).getTime() / 1000),
      created_lte: Math.floor(new Date(dateRange.endDate).getTime() / 1000),
    }),
    [dateRange]
  );

  const { billingSummary, billingSummaryLoading } = useDashboard({
    billingSummaryParams: billingParams,
  });
  const { data: worksapaces } = useWorkspaces({
    page: 1,
    limit: 10,
  });
  const { data: ticketsResponse } = useTickets({
    page: 1,
    limit: 5,
  });

  const tickets = useMemo(() => {
    if (!ticketsResponse?.tickets) return [];
    return ticketsResponse.tickets.map(ticket => ({
      id: `${ticket.id}`,
      user: {
        name: ticket.createdBy?.fullName || 'Unknown User',
        avatar: ticket.createdBy?.avatar,
      },
      type: ticket.title,
      status: ticket.status as 'Pending' | 'Completed' | 'Open' | 'In Progress',
      date: new Date(ticket.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    }));
  }, [ticketsResponse]);

  if (billingSummaryLoading) {
    return (
      <div className="h-full  content-center">
        <LoadingSpinner />
      </div>
    );
  }

  const statsData = [
    {
      title: 'Revenue',
      value: billingSummary?.revenue || '0',
      icon: <DollarSign className="w-6 h-6" />,
      color: 'success' as const,
      isWide: true,
    },
    {
      title: 'Total Workspaces',
      value: worksapaces?.meta.count || 0,
      icon: <Building2 className="w-6 h-6" />,
      color: 'primary' as const,
    },
    {
      title: 'Tickets',
      value: ticketsResponse?.pagination.total || 0,
      icon: <Flag className="w-6 h-6" />,
      color: 'danger' as const,
    },
  ];

  const handleRangeChange = (range: { startDate: string; endDate: string }) => {
    setDateRange(range);
  };

  const stats: BillingStat[] = [
    {
      id: '1',
      label: 'All Invoices number',
      type: 'invoices',
      value: billingSummary?.totalInvoices || 0,
    },
    {
      id: '2',
      label: 'Pending Invoices ',
      type: 'pending',
      value: billingSummary?.pendingInvoices || 0,
    },
    {
      id: '3',
      label: 'Overdue Invoices',
      type: 'overdue',
      value: billingSummary?.overdueInvoices || 0,
    },
    {
      id: '4',
      label: 'Paid Invoices',
      type: 'paid',
      value: billingSummary?.paidInvoices || 0,
    },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4  gap-6">
        {statsData.map((stat, index) => (
          <div key={index} className={`${index === 0 ? 'col-span-2' : 'col-span-1'}`}>
            <StatsCard key={index} title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} isWide={stat.isWide} />
          </div>
        ))}
      </div>

      {/* Tickets Table */}
      <TicketsTable tickets={tickets || []} title="Tickets" />

      {/* Two Column Layout */}
      <div className="grid grid-cols-1  gap-6">
        <BillingSummary stats={stats || []} title="Billing Summary" showDateFilter={false} handleRangeChange={handleRangeChange} />
      </div>

      {/* Upcoming Invoices */}
      <UpcomingInvoices invoices={billingSummary?.upcomingInvoices || []} title="Upcoming Invoices" />
    </div>
  );
};
