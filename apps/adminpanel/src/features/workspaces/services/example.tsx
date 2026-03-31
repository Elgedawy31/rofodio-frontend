import { DollarSign, Users, FileText, Clock } from 'lucide-react';

// Stats data for workspace billing
export const statsData = [
  {
    title: 'Total Revenue',
    value: '$ 10,000',
    icon: <DollarSign className="w-5 h-5" />,
    color: 'success' as const,
  },
  {
    title: 'Active Subscriptions',
    value: '100',
    icon: <Users className="w-5 h-5" />,
    color: 'secondary' as const,
  },
  {
    title: 'Invoices',
    value: '312',
    icon: <FileText className="w-5 h-5" />,
    color: 'primary' as const,
  },
  {
    title: 'Pending Invoices',
    value: '12',
    icon: <Clock className="w-5 h-5" />,
    color: 'warning' as const,
  },
];

// Plans data
export const plansData = [
  {
    name: 'Basic',
    price: '$100',
    period: 'Per Month',
    description: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
    isActive: false,
  },
  {
    name: 'Growth',
    price: '$150',
    period: 'Per Month',
    description: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
    isActive: true,
  },
  {
    name: 'Enterprise',
    price: '$200',
    period: 'Per Month',
    description: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.',
    isActive: false,
  },
];

// Billing history data
export const billingHistoryData = [
  {
    id: '1',
    invoiceNumber: 'INV-123567',
    plan: 'Basic plan',
    customer: { name: 'Roshan Khaleel', avatar: '' },
    date: '15 May, 2025',
    amount: '$100',
    status: 'Completed' as const,
  },
  {
    id: '2',
    invoiceNumber: 'INV-123567',
    plan: 'Basic plan',
    customer: { name: 'Roshan Khaleel', avatar: '' },
    date: '15 May, 2025',
    amount: '$100',
    status: 'Completed' as const,
  },
  {
    id: '3',
    invoiceNumber: 'INV-123567',
    plan: 'Basic plan',
    customer: { name: 'Roshan Khaleel', avatar: '' },
    date: '15 May, 2025',
    amount: '$100',
    status: 'Completed' as const,
  },
  {
    id: '4',
    invoiceNumber: 'INV-123567',
    plan: 'Basic plan',
    customer: { name: 'Roshan Khaleel', avatar: '' },
    date: '15 May, 2025',
    amount: '$100',
    status: 'Completed' as const,
  },
];

// Upcoming invoices data
export const upcomingInvoicesData = [
  {
    id: '1',
    workspaceName: 'Workspace name - plan name',
    planName: 'Due: 22 May, 2025',
    amount: '$100',
    dueDate: '22 May, 2025',
  },
  {
    id: '2',
    workspaceName: 'Workspace name - plan name',
    planName: 'Due: 22 May, 2025',
    amount: '$100',
    dueDate: '22 May, 2025',
  },
  {
    id: '3',
    workspaceName: 'Workspace name - plan name',
    planName: 'Due: 22 May, 2025',
    amount: '$100',
    dueDate: '22 May, 2025',
  },
  {
    id: '4',
    workspaceName: 'Workspace name - plan name',
    planName: 'Due: 22 May, 2025',
    amount: '$100',
    dueDate: '22 May, 2025',
  },
];

// Overdue invoices data
export const overdueInvoicesData = [
  {
    id: '1',
    workspaceName: 'Workspace name - plan name',
    planName: 'Overdue: 22 May, 2025',
    amount: '$100',
    dueDate: '22 May, 2025',
  },
  {
    id: '2',
    workspaceName: 'Workspace name - plan name',
    planName: 'Overdue: 22 May, 2025',
    amount: '$100',
    dueDate: '22 May, 2025',
  },
  {
    id: '3',
    workspaceName: 'Workspace name - plan name',
    planName: 'Overdue: 22 May, 2025',
    amount: '$100',
    dueDate: '22 May, 2025',
  },
  {
    id: '4',
    workspaceName: 'Workspace name - plan name',
    planName: 'Overdue: 22 May, 2025',
    amount: '$100',
    dueDate: '22 May, 2025',
  },
];
