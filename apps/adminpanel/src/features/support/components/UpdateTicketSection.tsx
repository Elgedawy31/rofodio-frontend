import { Card, CardHeader, CardBody, Button, Select, SelectItem, Chip } from '@heroui/react';
import type { SupportTicket } from '../types/tickets';

interface UpdateTicketSectionProps {
  ticket: SupportTicket;
  isEditing: boolean;
  selectedStatus: string;
  selectedPriority: string;
  isUpdating: boolean;
  statusOptions: Array<{ key: string; label: string; color: 'default' | 'warning' | 'danger' | 'success' }>;
  priorityOptions: Array<{ key: string; label: string; color: 'default' | 'warning' | 'danger' | 'success' }>;
  getStatusColor: (status: string) => 'default' | 'warning' | 'danger' | 'success';
  getPriorityColor: (priority: string) => 'default' | 'warning' | 'danger' | 'success';
  onEditToggle: () => void;
  onUpdateTicket: () => void;
  onStatusChange: (status: string) => void;
  onPriorityChange: (priority: string) => void;
}

export const UpdateTicketSection = ({
  ticket,
  isEditing,
  selectedStatus,
  selectedPriority,
  isUpdating,
  statusOptions,
  priorityOptions,
  getStatusColor,
  getPriorityColor,
  onEditToggle,
  onUpdateTicket,
  onStatusChange,
  onPriorityChange,
}: UpdateTicketSectionProps) => {
  return (
    <Card className="bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700">
      <CardHeader className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Update Ticket</h2>
        <div className="flex gap-2">
          {!isEditing ? (
            <Button
              color="primary"
              variant="solid"
              size="md"
              radius="lg"
              className="bg-primary-600 hover:bg-primary-700 text-white font-medium"
              onPress={onEditToggle}>
              Edit Status & Priority
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button
                color="success"
                variant="solid"
                size="md"
                radius="lg"
                className="bg-green-600 hover:bg-green-700 text-white font-medium"
                onPress={onUpdateTicket}
                isLoading={isUpdating}
                disabled={isUpdating}>
                Save Changes
              </Button>
              <Button
                color="default"
                variant="bordered"
                size="md"
                radius="lg"
                className="border-gray-300 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800"
                onPress={onEditToggle}
                disabled={isUpdating}>
                Cancel
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardBody>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Status Update */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Status</label>
            {!isEditing ? (
              <div className="flex items-center">
                <Chip className="text-sm font-bold" color={getStatusColor(ticket.status)} variant="flat" size="lg" radius="lg">
                  {statusOptions.find(option => option.key === ticket.status)?.label || ticket.status}
                </Chip>
              </div>
            ) : (
              <Select
                placeholder="Select status"
                selectedKeys={selectedStatus ? [selectedStatus] : []}
                onSelectionChange={keys => {
                  const selected = Array.from(keys)[0] as string;
                  onStatusChange(selected);
                }}
                className="w-full"
                variant="bordered"
                size="lg"
                radius="lg">
                {statusOptions.map(status => (
                  <SelectItem key={status.key}>{status.label}</SelectItem>
                ))}
              </Select>
            )}
          </div>

          {/* Priority Update */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Priority</label>
            {!isEditing ? (
              <div className="flex items-center">
                <Chip className="text-sm font-bold" color={getPriorityColor(ticket.priority)} variant="flat" size="lg" radius="lg">
                  {priorityOptions.find(option => option.key === ticket.priority)?.label || ticket.priority}
                </Chip>
              </div>
            ) : (
              <Select
                placeholder="Select priority"
                selectedKeys={selectedPriority ? [selectedPriority] : []}
                onSelectionChange={keys => {
                  const selected = Array.from(keys)[0] as string;
                  onPriorityChange(selected);
                }}
                className="w-full"
                variant="bordered"
                size="lg"
                radius="lg">
                {priorityOptions.map(priority => (
                  <SelectItem key={priority.key}>{priority.label}</SelectItem>
                ))}
              </Select>
            )}
          </div>
        </div>
      </CardBody>
    </Card>
  );
};
