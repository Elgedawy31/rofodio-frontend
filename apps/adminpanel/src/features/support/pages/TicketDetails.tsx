import { Card, CardBody, CardHeader } from '@heroui/react';
import { useParams } from 'react-router-dom';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AddCommentModal from '../components/AddCommentModal';
import { TicketHeader } from '../components/TicketHeader';
import { TicketInformation } from '../components/TicketInformation';
import { UpdateTicketSection } from '../components/UpdateTicketSection';
import { CommentsSection } from '../components/CommentsSection';
import { statusOptions, priorityOptions, getStatusColor, getPriorityColor } from '../utils/supportUtils';
import { useTicketById, useUpdateTicketStatusAndPriority } from '../hooks';

export const TicketDetails = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const { data: ticket, isLoading, error, isError } = useTicketById(ticketId!);
  const [isAddCommentModalOpen, setIsAddCommentModalOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedPriority, setSelectedPriority] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);

  const updateMutation = useUpdateTicketStatusAndPriority();

  useEffect(() => {
    if (isError && error) {
      toast.error(error?.message || 'Failed to load tickets');
    }
  }, [isError, error]);

  // Initialize form values when ticket data is loaded
  useEffect(() => {
    if (ticket) {
      setSelectedStatus(ticket.status);
      setSelectedPriority(ticket.priority);
    }
  }, [ticket]);

  const handleOpenAddCommentModal = () => {
    setIsAddCommentModalOpen(true);
  };

  const handleCloseAddCommentModal = () => {
    setIsAddCommentModalOpen(false);
  };

  const handleEditToggle = () => {
    if (isEditing) {
      // Reset to original values if canceling
      setSelectedStatus(ticket?.status || '');
      setSelectedPriority(ticket?.priority || '');
    }
    setIsEditing(!isEditing);
  };

  const handleUpdateTicket = async () => {
    if (!ticket || !ticketId) return;

    try {
      await updateMutation.mutateAsync({
        id: ticketId,
        data: {
          status: selectedStatus,
          priority: selectedPriority,
        },
      });

      toast.success('Ticket updated successfully!');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to update ticket');
      console.error('Update error:', error);
    }
  };

  const handleStatusChange = (status: string) => {
    setSelectedStatus(status);
  };

  const handlePriorityChange = (priority: string) => {
    setSelectedPriority(priority);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="p-6">
        <Card className="bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700">
          <CardBody>
            <p className="text-gray-600 dark:text-gray-400">Ticket not found.</p>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <Card className="bg-gray-50 dark:bg-gray-900/40 space-y-4 border border-gray-200 dark:border-gray-700 p-4">
        <CardHeader>
          <h1 className="text-4xl font-semibold text-gray-900 dark:text-white pt-6">Ticket Details</h1>
        </CardHeader>
        <CardBody className="space-y-6">
          {/* Ticket Header */}
          <TicketHeader ticket={ticket} getStatusColor={getStatusColor} getPriorityColor={getPriorityColor} />

          {/* Ticket Information */}
          <TicketInformation ticket={ticket} getStatusColor={getStatusColor} getPriorityColor={getPriorityColor} />

          {/* Update Status and Priority Section */}
          <UpdateTicketSection
            ticket={ticket}
            isEditing={isEditing}
            selectedStatus={selectedStatus}
            selectedPriority={selectedPriority}
            isUpdating={updateMutation.isPending}
            statusOptions={statusOptions}
            priorityOptions={priorityOptions}
            getStatusColor={getStatusColor}
            getPriorityColor={getPriorityColor}
            onEditToggle={handleEditToggle}
            onUpdateTicket={handleUpdateTicket}
            onStatusChange={handleStatusChange}
            onPriorityChange={handlePriorityChange}
          />

          {/* Comments Section */}
          <CommentsSection ticket={ticket} onAddComment={handleOpenAddCommentModal} />
        </CardBody>
      </Card>

      {/* Add Comment Modal */}
      <AddCommentModal
        isOpen={isAddCommentModalOpen}
        onOpenChange={setIsAddCommentModalOpen}
        onClose={handleCloseAddCommentModal}
        ticketId={ticketId!}
      />
    </div>
  );
};
