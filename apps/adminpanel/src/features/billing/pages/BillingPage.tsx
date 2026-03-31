import { useState } from 'react';
import { StatsCard } from '@/features/dashboard/components/StatsCard';
import { BillingHistoryTable } from '../components';
import { useGetInvoicesList, useGetBillingStaticsList } from '../hooks';
import moment from 'moment';
import type { Invoice } from '../types/billing';
import { Clock, DollarSign, FileText, Users } from 'lucide-react';
import { DateRangePicker, Skeleton } from '@heroui/react';
import { parseDate } from '@internationalized/date';
import type { DateValue } from '@internationalized/date';

// Initialize with current month range
const getCurrentMonthRange = () => {
  const startOfMonth = moment().startOf('month');
  const endOfToday = moment().endOf('day');

  return {
    created_gte: startOfMonth.unix(),
    created_lte: endOfToday.unix(),
  };
};

const BillingPage = () => {
  const [paginationParams, setPaginationParams] = useState<{
    starting_after?: string;
    ending_before?: string;
  }>({});

  const [filters, setFilters] = useState({
    status: '',
    customer: '',
    subscription: '',
  });

  const [dateRange, setDateRange] = useState<{
    created_gte?: number;
    created_lte?: number;
  }>(getCurrentMonthRange());

  // Initialize date picker value
  const [datePickerValue, setDatePickerValue] = useState<any>(() => {
    const today = parseDate(moment().format('YYYY-MM-DD'));
    const firstOfMonth = parseDate(moment().startOf('month').format('YYYY-MM-DD'));
    return {
      start: firstOfMonth,
      end: today,
    };
  });

  const handleDateRangeChange = (value: { start: DateValue; end: DateValue } | null) => {
    if (!value) {
      const defaultRange = getCurrentMonthRange();
      setDateRange(defaultRange);
      const today = parseDate(moment().format('YYYY-MM-DD'));
      const firstOfMonth = parseDate(moment().startOf('month').format('YYYY-MM-DD'));
      setDatePickerValue({
        start: firstOfMonth,
        end: today,
      });
      return;
    }
    const { start, end } = value;

    // Using ISO format strings
    const startDate = `${start.year}-${String(start.month).padStart(2, '0')}-${String(start.day).padStart(2, '0')}`;
    const endDate = `${end.year}-${String(end.month).padStart(2, '0')}-${String(end.day).padStart(2, '0')}`;

    const newRange = {
      created_gte: moment(startDate, 'YYYY-MM-DD').unix(),
      created_lte: moment(endDate, 'YYYY-MM-DD').endOf('day').unix(),
    };

    setDateRange(newRange);
    setDatePickerValue(value);
  };

  const { data: billingStats, isLoading: isStatsLoading } = useGetBillingStaticsList(dateRange);
  const { data: invoicesData, isLoading } = useGetInvoicesList({
    limit: 10,
    ...paginationParams,
    status: filters.status || undefined,
    customer: filters.customer || undefined,
    subscription: filters.subscription || undefined,
  });

  const handleNextPage = () => {
    if (invoicesData?.pagination?.next_cursor) {
      setPaginationParams({
        starting_after: invoicesData.pagination.next_cursor,
        ending_before: undefined,
      });
    }
  };

  const handlePrevPage = () => {
    if (invoicesData?.pagination?.prev_cursor) {
      setPaginationParams({
        ending_before: invoicesData.pagination.prev_cursor,
        starting_after: undefined,
      });
    }
  };

  const transformInvoicesToRecords = (invoices?: Invoice[]) => {
    if (!invoices) return [];

    return invoices.map(invoice => ({
      id: invoice.id,
      invoiceNumber: invoice.number,
      plan: invoice.lines.data[0]?.product?.name || 'Unknown',
      workspace: {
        id: invoice.lines.data[0]?.metadata.workspaceId || 'Unknown',
        name: invoice.customer_name || invoice.customer_email || 'Unknown',
      },
      date: moment.unix(invoice.created).format('MMM DD, YYYY'),
      time: moment.unix(invoice.created).format('hh:mm A'),
      amount: `$${(invoice.amount_due / 100).toFixed(2)}`,
      status: (invoice.status === 'paid'
        ? 'Completed'
        : invoice.status === 'open'
          ? 'Pending'
          : invoice.status === 'void'
            ? 'Failed'
            : 'In Progress') as 'Completed' | 'Pending' | 'Failed' | 'In Progress',
    }));
  };

  return (
    <div>
      <div className="p-6 space-y-6 m-6 border dark:border-gray-600 rounded-3xl bg-white dark:bg-gray-800">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <h1 className="text-4xl font-semibold text-gray-900 dark:text-white mb-2">Billing</h1>
          <div className="flex gap-4">
            <DateRangePicker
              className="max-w-sm rounded-full"
              variant="bordered"
              aria-label="Select range date"
              onChange={handleDateRangeChange}
              value={datePickerValue}
            />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isStatsLoading ? (
            // Loading state
            <>
              <Skeleton className="h-36 rounded-xl" />
              <Skeleton className="h-36 rounded-xl" />
              <Skeleton className="h-36 rounded-xl" />
              <Skeleton className="h-36 rounded-xl" />
            </>
          ) : billingStats?.billingSummary ? (
            // Data loaded state
            <>
              <StatsCard
                title="Total Revenue"
                value={`$${(billingStats.billingSummary.revenue / 100).toFixed(2)}`}
                icon={<DollarSign className="w-5 h-5" />}
                color="success"
              />
              <StatsCard
                title="Paid Invoices"
                value={billingStats.billingSummary.paidInvoices.toString()}
                icon={<FileText className="w-5 h-5" />}
                color="primary"
              />
              <StatsCard
                title="Pending Invoices"
                value={billingStats.billingSummary.pendingInvoices.toString()}
                icon={<Users className="w-5 h-5" />}
                color="warning"
              />
              <StatsCard
                title="Overdue Invoices"
                value={billingStats.billingSummary.overdueInvoices.toString()}
                icon={<Clock className="w-5 h-5" />}
                color="danger"
              />
            </>
          ) : (
            // Fallback empty state (optional)
            <>
              <StatsCard title="Total Revenue" value="$0.00" icon={<DollarSign className="w-5 h-5" />} color="success" />
              <StatsCard title="Paid Invoices" value="0" icon={<FileText className="w-5 h-5" />} color="primary" />
              <StatsCard title="Pending Invoices" value="0" icon={<Users className="w-5 h-5" />} color="warning" />
              <StatsCard title="Overdue Invoices" value="0" icon={<Clock className="w-5 h-5" />} color="danger" />
            </>
          )}
        </div>

        {/* Billing History Table */}
        <BillingHistoryTable
          records={transformInvoicesToRecords(invoicesData?.data)}
          invoices={invoicesData?.data || []}
          isLoading={isLoading}
          hasNextPage={invoicesData?.pagination?.has_more}
          hasPrevPage={!!invoicesData?.pagination?.prev_cursor}
          onNextPage={handleNextPage}
          onPrevPage={handlePrevPage}
          onFilterChange={setFilters}
        />
      </div>
    </div>
  );
};

export default BillingPage;
