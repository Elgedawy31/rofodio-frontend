import { Card, Avatar, Chip } from '@heroui/react';
import type { SupportTicket } from '../types/tickets';

interface TicketHeaderProps {
  ticket: SupportTicket;
  getStatusColor: (status: string) => 'default' | 'warning' | 'danger' | 'success';
  getPriorityColor: (priority: string) => 'default' | 'warning' | 'danger' | 'success';
}

export const TicketHeader = ({ ticket, getStatusColor, getPriorityColor }: TicketHeaderProps) => {
  return (
    <Card shadow="sm" className="bg-gray-50 dark:bg-gray-900/40 p-4 border border-gray-200 dark:border-gray-700">
      <div className="space-y-4">
        <div className="flex flex-col gap-4 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
          <div className="flex gap-5">
            <Avatar isBordered radius="full" size="md" src={ticket.createdBy?.avatar} />
            <div className="flex flex-col gap-1 items-start justify-center">
              <h4 className="text-lg font-bold leading-none">{ticket.createdBy?.fullName || 'Unknown User'}</h4>
              <h5 className="text-base font-medium tracking-tight text-gray-400 dark:text-gray-300">
                {ticket.workspaceId?.name || 'Unknown Workspace'}
              </h5>
            </div>
          </div>
          <div className="flex justify-between gap-3">
            <div>
              <span className="font-semibold text-[20px]">{ticket.title}</span>
            </div>
            <div className="flex items-center gap-2">
              <Chip className="text-sm font-bold" color={getStatusColor(ticket.status)} variant="flat" size="md" radius="lg">
                {ticket.status}
              </Chip>
              <Chip className="text-sm font-bold" color={getPriorityColor(ticket.priority)} variant="flat" size="md" radius="lg">
                {ticket.priority}
              </Chip>
            </div>
          </div>
          <div className="flex gap-1">
            <h4 className="font-semibold text-base text-gray-500 dark:text-gray-400 mt-1">{ticket.description}</h4>
          </div>
        </div>
      </div>
    </Card>
  );
};
