import { FileStack, FileText, Users, ClipboardCheck } from 'lucide-react';
import { StatsCard } from '@/features/dashboard/components/StatsCard';
import type { PaginationInfo } from '../types/tickets';

interface SupportCardsProps {
  paginationInfo: PaginationInfo;
}

export const SupportCards = ({ paginationInfo }: SupportCardsProps) => {
  // Calculate stats from real data
  const totalTickets = paginationInfo.total;
  const pendingTickets = paginationInfo.pending;
  const inProgressTickets = paginationInfo.inProgress;
  const completedTickets = paginationInfo.completed;
  const statsData = [
    {
      title: 'Total Tickets',
      value: totalTickets.toString(),
      icon: <FileStack className="w-5 h-5" />,
      color: 'success' as const,
    },
    {
      title: 'Pending Tickets',
      value: pendingTickets.toString(),
      icon: <FileText className="w-5 h-5" />,
      color: 'danger' as const,
    },
    {
      title: 'InProgress',
      value: inProgressTickets.toString(),
      icon: <Users className="w-5 h-5" />,
      color: 'secondary' as const,
    },
    {
      title: 'Completed Tickets',
      value: completedTickets.toString(),
      icon: <ClipboardCheck className="w-5 h-5" />,
      color: 'success' as const,
    },
  ];

  return (
    <div className=" space-y-6">
      {/* Header */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Tickets</h1>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsData.map((stat, index) => (
          <StatsCard key={index} title={stat.title} value={stat.value} icon={stat.icon} color={stat.color} />
        ))}
      </div>
    </div>
  );
};
