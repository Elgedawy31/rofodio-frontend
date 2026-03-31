import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardBody, CardHeader, Button, Chip, Divider, Avatar, useDisclosure } from "@heroui/react";
import { ArrowLeft, MessageSquare, Clock, User, Calendar } from "lucide-react";
import { useTicket } from "../hooks/useTickets";
import { getStatusColor, getPriorityColor } from "../utils/ticketUtils";
import showToast from "@rofodio/utils/show-toast";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import AddCommentModal from "../components/AddCommentModal";
import { MediaAttachment } from "../components/MediaAttachment";

const TicketDetails = () => {
  const { ticketId } = useParams<{ ticketId: string }>();
  const navigate = useNavigate();
  const { data: ticket, isLoading, error, isError } = useTicket(ticketId!);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [selectedPriority, setSelectedPriority] = useState<string>("");

  useEffect(() => {
    if (isError && error) {
      showToast(error?.message || "Failed to load ticket", "error");
    }
  }, [isError, error]);

  useEffect(() => {
    if (ticket) {
      setSelectedStatus(ticket.status);
      setSelectedPriority(ticket.priority);
    }
  }, [ticket]);

  const handleBack = () => {
    navigate(-1);
  };

  const handleCloseModal = () => {
    onOpenChange();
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
    <div className="p-6 space-y-6 dark:bg-gray-900 bg-gray-50 min-h-screen">
      {/* Header with back button */}
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="sm"
          onPress={handleBack}
          className="flex items-center gap-2"
        >
          <ArrowLeft size={16} />
          Back
        </Button>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Ticket Details
        </h1>
      </div>

      <Card className=" p-4 bg-gray-50 dark:bg-gray-900/40 border border-gray-200 dark:border-gray-700">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-center gap-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {ticket.title}
              </h2>
              {/* <p className="text-lg font-semibold text-gray-600 dark:text-gray-400">
                #{ticket.id}
              </p> */}
            </div>
            <div className="flex items-center gap-2">
              <>
                <Chip
                  color={getStatusColor(ticket.status)}
                  variant="flat"
                  size="sm"
                  
                >
                  {ticket.status}
                </Chip>
                <Chip
                  color={getPriorityColor(ticket.priority)}
                  variant="flat"
                  size="sm"
                  
                >
                  {ticket.priority}
                </Chip>
              </>
            </div>
          </div>
        </CardHeader>

        <CardBody className="space-y-6">
          {/* Ticket Description */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Description
            </h3>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {ticket.description}
              </p>
            </div>
          </div>

          {/* Ticket Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">

              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Created
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(ticket.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Last Updated
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(ticket.updatedAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4">


              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Comments
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {ticket.commentCount} comments
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Divider />

          {/* Comments Section */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Comments ({ticket.commentCount})
              </h3>
              <Button
                color="primary"
                variant="flat"
                onPress={onOpen}
                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-medium px-4 py-2 rounded-lg transition-colors"
              >
                <MessageSquare size={16} />
                Add Comment
              </Button>
            </div>

            <div className="space-y-4">
              {ticket.comments && ticket.comments.length > 0 ? (
                ticket.comments.map((comment) => (
                  <div
                    key={comment._id}
                    className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-start gap-3">
                      <Avatar
                        src={comment.user.avatar}
                        name={comment.user.fullName}
                        size="sm"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {comment.user.fullName}
                          </span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {new Date(comment.createdAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>

                        {/* Comment Text */}
                        {comment.comment && (
                          <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap mb-3">
                            {comment.comment}
                          </p>
                        )}

                        {/* Media Attachments */}
                        <MediaAttachment media={comment.media || []} />
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">
                    No comments yet. Be the first to comment!
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Add Comment Modal */}
      <AddCommentModal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        onClose={handleCloseModal}
        ticketId={ticketId!}
      />
    </div>
  );
};

export default TicketDetails;
