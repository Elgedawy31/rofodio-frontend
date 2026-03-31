import { getPriorityColor, getStatusColor } from "@/utils/ticketUtils";
import { Card, Button, Chip, Divider } from "@heroui/react";
import { Clock, MessageSquare } from "lucide-react";
import React from "react";
interface TicketsSectionProps {
  ticketsData?: any;
  ticketsLoading?: boolean;
  ticketsError?: Error | null;
  handleViewTicketDetails: (ticketId: string) => void;
  navigate: (path: string) => void;
}

const TicketsSection: React.FC<TicketsSectionProps> = ({
  ticketsData,
  ticketsLoading,
  ticketsError,
  handleViewTicketDetails,
  navigate,
}) => (
  <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 w-[95%] mx-auto mt-4 max-h-[70vh] overflow-y-auto">
    <div className="flex items-center justify-between w-full mb-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
        Workspace Tickets
      </h2>
      <Button
        variant="bordered"
        className="text-base font-semibold"
        onClick={() => navigate('/teamApp/users/create-ticket')}
      >
        Create Ticket
      </Button>
    </div>

    {ticketsLoading ? (
      <div className="flex justify-center items-center min-h-[200px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    ) : ticketsError ? (
      <div className="text-center py-8">
        <p className="text-red-500 dark:text-red-400">Error loading tickets</p>
      </div>
    ) : (
      <Card shadow="sm" className="bg-gray-50 dark:bg-gray-900/40 p-4">
        <div className="space-y-4">
          {ticketsData?.tickets && ticketsData.tickets.length > 0 ? (
            ticketsData.tickets.map((ticket: any) => (
              <div key={ticket.id} className="flex flex-col gap-4 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex justify-between gap-3">
                  <div>
                    <span className="font-semibold text-[20px]">{ticket.id}</span>
                    <h4 className="font-semibold text-base text-gray-500 dark:text-gray-400 mt-1">{ticket.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{ticket.description}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Chip className="text-sm font-bold" color={getStatusColor(ticket.status)} variant="flat" size="md" radius="sm">
                      {ticket.status}
                    </Chip>
                    <Chip className="text-sm font-bold" color={getPriorityColor(ticket.priority)} variant="flat" size="md" radius="sm">
                      {ticket.priority}
                    </Chip>
                  </div>
                </div>
                <Divider className="my-2" />
                {/* User info row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center text-gray-600 font-semibold dark:text-gray-300 text-sm gap-4">
                      <div className="flex items-center gap-1">
                        <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-blue-900/20 flex items-center justify-center">
                          <MessageSquare size={20} className="text-gray-600 dark:text-gray-300" />
                        </div>
                        <div>
                          <span>{ticket.commentCount} Comments</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-blue-900/20 flex items-center justify-center">
                          <Clock size={20} className="text-gray-600 dark:text-gray-300" />
                        </div>
                        <div>
                          <span>Updated {new Date(ticket.updatedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="bordered"
                      className="text-base font-semibold"
                      onClick={() => handleViewTicketDetails(ticket.id)}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 dark:text-gray-400">No tickets found</p>
            </div>
          )}
        </div>
      </Card>
    )}
  </div>
);

export default TicketsSection;