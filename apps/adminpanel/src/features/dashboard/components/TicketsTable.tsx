import React from 'react';
import { DataTable } from '@/shared/ui/DataTable';
import type { TableColumn, TableAction } from '@/shared/ui/DataTable';
import { Card, CardBody, CardHeader } from '@heroui/react';
import { useNavigate } from 'react-router-dom';

interface Ticket {
  id: string;
  name?: string; // Optional for backward compatibility
  user?: { name: string; avatar?: string }; // Keep user for backward compatibility
  type: string;
  status: 'Pending' | 'Completed' | 'Open' | 'In Progress';
  date: string;
}

interface TicketsTableProps {
  tickets: Ticket[];
  isLoading?: boolean;
  title?: string;
}

export const TicketsTable: React.FC<TicketsTableProps> = ({ tickets, isLoading = false, title = 'Tickets' }) => {
  const transformedTickets = tickets.map(ticket => ({
    ...ticket,
    name: ticket.user?.name || ticket.name || 'Unknown User', // Use name field for default rendering
  }));

  const navigate = useNavigate();

  // Define table columns
  const columns: TableColumn[] = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'User', sortable: true }, // Changed from 'user' to 'name' for default rendering
    { key: 'type', label: 'Type', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'date', label: 'Date', sortable: true },
  ];

  // Define custom actions
  const actions: TableAction[] = [
    {
      key: 'view',
      label: 'View Details',
      onAction: item => navigate(`/support/${item.id}`),
    },
  ];

  return (
    <Card className="dark:bg-gray-800/50">
      <CardHeader className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">{title}</h2>
      </CardHeader>
      <CardBody>
        <DataTable
          data={transformedTickets}
          columns={columns}
          actions={actions}
          selectable={false}
          selectedItems={[]}
          isLoading={isLoading}
          emptyContent="No tickets found"
          pageSize={5}
        />
      </CardBody>
    </Card>
  );
};
