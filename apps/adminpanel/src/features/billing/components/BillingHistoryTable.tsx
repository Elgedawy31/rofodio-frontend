import React, { useState } from 'react';
import type { Invoice } from '../types/billing';
import { useNavigate } from 'react-router-dom';
import { DataTable } from '@/shared/ui/DataTable';
import type { TableColumn, TableAction } from '@/shared/ui/DataTable';
import { Card, CardBody, CardHeader } from '@heroui/react';
import SearchFilterBar from './SearchFilterbar';
import { getPlanClasses, getStatusClasses } from '../utils/colors';
// import SuspendWorkspaceModal from './SuspendWorkspaceModal';
// import RemoveModal from './RemoveModal';
// import { useSuspendInvoice, useDeleteInvoice } from '../hooks';
import ChangeDueDateModal from './ChangeDueDateModal';
import BillingSidebar from './BillingSidebar';
import { useMarkInvoicePaid, useChangeInvoiceDueDate } from '../hooks';

interface BillingRecord {
  id: string;
  invoiceNumber: string;
  plan: string;
  workspace: {
    id: string;
    name: string;
    avatar?: string;
  };
  date: string;
  time: string;
  amount: string;
  status: 'Completed' | 'Failed' | 'Pending' | 'In Progress';
}

interface BillingHistoryTableProps {
  records: BillingRecord[];
  invoices: Invoice[];
  isLoading?: boolean;
  hasNextPage?: boolean;
  hasPrevPage?: boolean;
  onNextPage?: () => void;
  onPrevPage?: () => void;
  onFilterChange?: (filters: { status: string; customer: string; subscription: string }) => void;
}

// Define table columns
const columns: TableColumn[] = [
  { key: 'invoiceNumber', label: 'Invoices', sortable: true },
  { key: 'plan', label: 'Plan', sortable: true },
  { key: 'workspace', label: 'Workspace', sortable: true },
  { key: 'date', label: 'Date', sortable: true },
  { key: 'time', label: 'Time', sortable: true },
  { key: 'amount', label: 'Amount', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
];

//* Not supported by backend yet
// const invoiceInitialData = {
//   isOpen: false,
//   billingNumber: '',
//   workspaceId: '',
//   id: '',
// };

export const BillingHistoryTable: React.FC<BillingHistoryTableProps> = ({
  records,
  invoices,
  isLoading = false,
  hasNextPage,
  hasPrevPage,
  onNextPage,
  onPrevPage,
  onFilterChange,
}) => {
  const navigate = useNavigate();

  // API hooks
  // const suspendInvoiceMutation = useSuspendInvoice();
  // const deleteInvoiceMutation = useDeleteInvoice();
  const markInvoicePaidMutation = useMarkInvoicePaid();
  const changeDueDateMutation = useChangeInvoiceDueDate();

  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    customer: '',
    subscription: '',
  });
  //* Not supported by backend yet
  // const [suspendModal, setSuspendModal] = useState<IInvoiceInitalData>(invoiceInitialData);
  // const [removeModal, setRemoveModal] = useState<IInvoiceInitalData>(invoiceInitialData);

  const [changeDueDateModal, setChangeDueDateModal] = useState<{
    isOpen: boolean;
    billingNumber: string;
    dueDate: number | null;
    id: string;
  }>({
    isOpen: false,
    billingNumber: '',
    dueDate: null,
    id: '',
  });

  const [billingSidebar, setBillingSidebar] = useState<{
    isOpen: boolean;
    selectedRecord: BillingRecord | null;
  }>({
    isOpen: false,
    selectedRecord: null,
  });

  // Define custom actions
  const actions: TableAction[] = [
    {
      key: 'details',
      label: 'Details',
      onAction: item => {
        const fullInvoice = invoices.find((inv: Invoice) => inv.id === item.id);
        if (fullInvoice) {
          navigate(`/billing/${item.id}`, { state: { invoice: fullInvoice } });
        }
      },
    },
    {
      key: 'mark as paid',
      label: 'Mark as paid',
      onAction: item => setBillingSidebar({ isOpen: true, selectedRecord: item }),
      disappear: item => item.status === 'Completed',
    },
    {
      key: 'change due date',
      label: 'Change due date',
      onAction: item => {
        const invoice = invoices.find(inv => inv.id === item.id);
        setChangeDueDateModal({
          isOpen: true,
          billingNumber: item.invoiceNumber,
          dueDate: invoice?.due_date || null,
          id: item.id,
        });
      },
      disappear: item => item.status !== 'In Progress',
    },
    //* Not supported by backend yet
    // {
    //   key: 'suspend',
    //   label: 'Suspend',
    //   onAction: item =>
    //     setSuspendModal({
    //       isOpen: true,
    //       billingNumber: item.invoiceNumber,
    //       workspaceId: item.workspace.id,
    //       id: item.id,
    //     }),
    //   disappear: item => item.status === 'Completed' || item.status === 'Failed',
    // },
    // {
    //   key: 'delete',
    //   label: 'Delete',
    //   onAction: item =>
    //     setRemoveModal({
    //       isOpen: true,
    //       billingNumber: item.invoiceNumber,
    //       workspaceId: item.workspace.id,
    //       id: item.id,
    //     }),
    // },
  ];

  const filtersOptions = [
    {
      name: 'status',
      options: [
        { value: '', label: 'All Statuses' },
        { value: 'draft', label: 'Draft' },
        { value: 'open', label: 'Pending' },
        { value: 'paid', label: 'Completed' },
        { value: 'uncollectible', label: 'Uncollectible' },
        { value: 'void', label: 'Failed' },
      ],
      placeholder: 'Filter by status',
      value: filters.status,
      onChange: (value: string) => {
        const newFilters = { ...filters, status: value };
        setFilters(newFilters);
        onFilterChange?.(newFilters);
      },
    },
    {
      name: 'customer',
      options: [], // Placeholder for customer filter
      placeholder: 'Customer (coming soon)',
      value: filters.customer,
      onChange: () => {}, // No-op for now
    },
    {
      name: 'subscription',
      options: [], // Placeholder for subscription filter
      placeholder: 'Subscription (coming soon)',
      value: filters.subscription,
      onChange: () => {}, // No-op for now
    },
  ];

  // Filter records based on search term
  const searchRecords = records.filter(record => {
    const invoiceNumber = record.invoiceNumber || '';
    const plan = record.plan || '';
    const workspaceName = record.workspace?.name || '';

    return (
      invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      workspaceName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  //* Not supported by backend yet
  // const handleSuspend = () => {
  //   suspendInvoiceMutation.mutate(suspendModal.id, {
  //     onSuccess: () => {
  //       setSuspendModal(invoiceInitialData);
  //     },
  //   });
  // };

  // const handleRemove = () => {
  //   deleteInvoiceMutation.mutate(removeModal.id, {
  //     onSuccess: () => {
  //       setRemoveModal(invoiceInitialData);
  //     },
  //   });
  // };

  const handleChangeDueDate = (newDate: number) => {
    if (changeDueDateModal.id) {
      changeDueDateMutation.mutate(
        { id: changeDueDateModal.id, newDueDate: new Date(newDate).getTime() },
        {
          onSuccess: () => {
            setChangeDueDateModal({ isOpen: false, billingNumber: '', id: '', dueDate: null });
          },
        }
      );
    }
  };

  const handleSidebarSubmit = (recordId: string, markAsPaid: boolean) => {
    if (markAsPaid) {
      markInvoicePaidMutation.mutate(recordId, {
        onSuccess: () => {
          setBillingSidebar({ isOpen: false, selectedRecord: null });
        },
      });
    } else {
      setBillingSidebar({ isOpen: false, selectedRecord: null });
    }
  };

  const handleSidebarClose = () => {
    setBillingSidebar({ isOpen: false, selectedRecord: null });
  };

  return (
    <Card className="dark:bg-gray-800/50 border-0 shadow-none">
      <CardHeader className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">Billing History</h2>
        <div className="flex items-center gap-3">
          <SearchFilterBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} filters={filtersOptions} />
        </div>
      </CardHeader>
      <CardBody>
        <DataTable
          data={searchRecords}
          columns={columns}
          actions={actions}
          selectable={false}
          isLoading={isLoading}
          emptyContent="No billing records found"
          pageSize={10}
          renderCell={(item, columnKey) => {
            switch (columnKey) {
              case 'invoiceNumber':
                return <span className="font-mono text-sm">{item.invoiceNumber}</span>;
              case 'plan':
                return <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPlanClasses(item.plan)}`}>{item.plan}</span>;
              case 'workspace':
                return (
                  <div
                    className="flex items-center gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 p-2 rounded-lg transition-colors"
                    onClick={() => navigate(`/workspaces/${item.workspace.id}`)}>
                    <span className="font-medium">{item.workspace.name}</span>
                  </div>
                );
              case 'date':
                return <span className="text-sm">{item.date}</span>;
              case 'time':
                return <span className="text-sm text-gray-500">{item.time}</span>;
              case 'amount':
                return <span className="font-semibold">{item.amount}</span>;
              case 'status':
                return <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusClasses(item.status)}`}>{item.status}</span>;
              default:
                return null;
            }
          }}
        />

        {/* Pagination */}
        <div className="flex justify-between mt-4">
          <button
            className={`px-4 py-2 rounded-md ${hasPrevPage ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
            disabled={!hasPrevPage || isLoading}
            onClick={onPrevPage}>
            Previous
          </button>
          <button
            className={`px-4 py-2 rounded-md ${hasNextPage ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
            disabled={!hasNextPage || isLoading}
            onClick={onNextPage}>
            Next
          </button>
        </div>
      </CardBody>

      {/* Suspend Workspace Modal - Not supported by backend yet*/}
      {/* <SuspendWorkspaceModal
        isOpen={suspendModal.isOpen}
        onOpenChange={open => setSuspendModal(prev => ({ ...prev, isOpen: open }))}
        onClose={() => setSuspendModal(invoiceInitialData)}
        billingNumber={suspendModal.billingNumber}
        onSuspend={handleSuspend}
        onRoute={() => navigate(`/workspaces/${suspendModal.workspaceId}`)}
      /> */}

      {/* Remove Modal - Not supported by backend yet*/}
      {/* <RemoveModal
        isOpen={removeModal.isOpen}
        onOpenChange={open => setRemoveModal(prev => ({ ...prev, isOpen: open }))}
        onClose={() => setRemoveModal(invoiceInitialData)}
        billingNumber={removeModal.billingNumber}
        onRemove={handleRemove}
        onCancel={() => setRemoveModal(invoiceInitialData)}
      /> */}

      {/* Change Due Date Modal */}
      <ChangeDueDateModal
        isOpen={changeDueDateModal.isOpen}
        onOpenChange={open => setChangeDueDateModal(prev => ({ ...prev, isOpen: open }))}
        onClose={() => setChangeDueDateModal({ isOpen: false, billingNumber: '', id: '', dueDate: null })}
        onConfirm={handleChangeDueDate}
        dueDate={changeDueDateModal.dueDate}
        onCancel={() => setChangeDueDateModal({ isOpen: false, billingNumber: '', id: '', dueDate: null })}
      />

      {/* Billing Sidebar */}
      <BillingSidebar
        isOpen={billingSidebar.isOpen}
        onClose={handleSidebarClose}
        invoice={invoices.find(inv => inv.id === billingSidebar.selectedRecord?.id) || null}
        onSubmit={handleSidebarSubmit}
      />
    </Card>
  );
};
