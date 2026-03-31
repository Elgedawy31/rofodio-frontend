import { Chip } from '@heroui/react';
import type { SupportTicket } from '../types/tickets';

interface TicketInformationProps {
  ticket: SupportTicket;
  getStatusColor: (status: string) => 'default' | 'warning' | 'danger' | 'success';
  getPriorityColor: (priority: string) => 'default' | 'warning' | 'danger' | 'success';
}

export const TicketInformation = ({ ticket, getStatusColor, getPriorityColor }: TicketInformationProps) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <>
      <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Ticket Information</h1>
      <div className="flex flex-col gap-4 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <div className="flex justify-between gap-3">
          <div>
            <span className="font-semibold text-base text-gray-500 dark:text-gray-400">Status</span>
          </div>
          <div className="flex items-center gap-2">
            <Chip className="text-sm font-bold" color={getStatusColor(ticket.status)} variant="flat" size="lg" radius="sm">
              {ticket.status}
            </Chip>
          </div>
        </div>
        <div className="flex justify-between gap-3">
          <div>
            <span className="font-semibold text-base text-gray-500 dark:text-gray-400">Priority</span>
          </div>
          <div className="flex items-center gap-2">
            <Chip className="text-sm font-bold" color={getPriorityColor(ticket.priority)} variant="flat" size="lg" radius="sm">
              {ticket.priority}
            </Chip>
          </div>
        </div>
        <div className="flex justify-between gap-3">
          <div>
            <span className="font-semibold text-base text-gray-500 dark:text-gray-400">Created</span>
          </div>
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-base text-gray-500 dark:text-gray-400 mt-1">{formatDate(ticket.createdAt)}</h4>
          </div>
        </div>
        <div className="flex justify-between gap-3">
          <div>
            <span className="font-semibold text-base text-gray-500 dark:text-gray-400">Last Updated</span>
          </div>
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-base text-gray-500 dark:text-gray-400 mt-1">{formatDate(ticket.updatedAt)}</h4>
          </div>
        </div>
        <div className="flex justify-between gap-3">
          <div>
            <span className="font-semibold text-base text-gray-500 dark:text-gray-400">Comments</span>
          </div>
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-base text-gray-500 dark:text-gray-400 mt-1">
              {ticket.commentCount} comment{ticket.commentCount !== 1 ? 's' : ''}
            </h4>
          </div>
        </div>
      </div>
    </>
  );
};
