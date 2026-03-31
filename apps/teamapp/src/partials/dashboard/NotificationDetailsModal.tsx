import React, { memo } from "react";
import ModalBlank from "@rofodio/ui/modal-blank";
import {
  Bell,
  Calendar,
  Clock,
  Users,
  Folder,
  MessageSquare,
  CheckCircle,
} from "lucide-react";
import {
  NotificationInterface,
  NotificationContent,
} from "@rofodio/types/notification";
interface NotificationDetailsModalProps {
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  selectedNotification: NotificationInterface | null;
}

const NotificationDetailsModal: React.FC<NotificationDetailsModalProps> = ({
  modalOpen,
  setModalOpen,
  selectedNotification,
}) => {
  const getNotificationIcon = (type: string | undefined): React.ReactNode => {
    switch (true) {
      case type?.includes("appointment") ||
        type?.includes("event") ||
        type?.includes("meeting"):
        return <Calendar className="w-6 h-6 text-blue-500" />;
      case type?.includes("project"):
        return <Folder className="w-6 h-6 text-indigo-500" />;
      case type?.includes("channel"):
        return <Users className="w-6 h-6 text-green-500" />;
      case type?.includes("message"):
        return <MessageSquare className="w-6 h-6 text-purple-500" />;
      case type?.includes("task"):
        return <CheckCircle className="w-6 h-6 text-orange-500" />;
      default:
        return <Bell className="w-6 h-6 text-blue-500" />;
    }
  };

  const getPriorityName = (priority: number | undefined): string => {
    switch (priority) {
      case 1:
        return "High";
      case 2:
        return "Medium";
      case 3:
        return "Low";
      default:
        return "Not set";
    }
  };

  const getNotificationContent = (
    notification: NotificationInterface | null
  ): NotificationContent => {
    if (!notification) return {};

    const formatDateTime = (
      startTime?: string | Date,
      endTime?: string | Date
    ): { date: string; timeRange?: string } | null => {
      if (!startTime) return null;
      const date = new Date(startTime).toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      if (!endTime) return { date };

      const start = new Date(startTime).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const end = new Date(endTime).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
      return { date, timeRange: `${start} - ${end}` };
    };

    switch (notification.type) {
      case "newTask":
        return {
          title: "New Task Assigned",
          description: notification.data.title,
          additionalInfo: notification.data.description,
          metadata: {
            priority: getPriorityName(notification.data.priority),
            status: notification.data.status,
            deadline: notification.data.deadline
              ? new Date(notification.data.deadline).toLocaleDateString()
              : "No deadline set",
          },
        };
      case "newIndependentTask":
        return {
          title: "New Independent Task",
          description: notification.data.title,
          additionalInfo: notification.data.description,
          metadata: {
            priority: getPriorityName(notification.data.priority),
            status: notification.data.status,
          },
        };
      case "subTasks_added":
        return {
          title: "Subtasks Added",
          description: `New subtasks added to "${notification.data.title}"`,
          additionalInfo: notification.data.description,
        };
      case "appointmentScheduled": {
        const scheduledDateTime = formatDateTime(
          notification.data.startTime ||
            notification.data.updatedInfo?.startTime,
          notification.data.endTime || notification.data.updatedInfo?.endTime
        );

        // For appointment update
        if (notification.data.updatedInfo) {
          return {
            title: "Appointment Updated",
            description: notification.data.message,
            datetime: scheduledDateTime,
            metadata: {
              title: notification.data.updatedInfo.title,
              requester: notification.data.updatedInfo.requesterName,
              requesterEmail: notification.data.updatedInfo.requesterEmail,
            },
          };
        }

        // For new appointment request
        if (notification.data.requesterInfo) {
          return {
            title: "New Appointment Request",
            description: notification.data.message,
            datetime: scheduledDateTime,
            metadata: {
              requester: notification.data.requesterInfo.name,
              requesterEmail: notification.data.requesterInfo.email,
            },
          };
        }
        // For regular appointment notification
        return {
          title: "Appointment Scheduled",
          description: notification.data.message,
          datetime: scheduledDateTime,
        };
      }
      case "appointmentDeleted": {
        const deletedDateTime = formatDateTime(
          notification.data.appointmentInfo?.startTime,
          notification.data.appointmentInfo?.endTime
        );
        return {
          title: "Appointment Cancelled",
          description: notification.data.message,
          datetime: deletedDateTime,
          metadata: {
            // title: notification?.data?.appointmentInfo?.title
          },
        };
      }
      case "newAppointment": {
        const newAppointmentTime = formatDateTime(
          notification.data.startTime,
          notification.data.endTime
        );
        return {
          title: "New Appointment",
          description: notification.data.message,
          datetime: newAppointmentTime,
          metadata: {
            requesterInfo: notification.data.requesterInfo,
          },
        };
      }
      case "newProject":
        return {
          title: "New Project Created",
          description: notification.data.name,
          additionalInfo: notification.data.description,
          metadata: {
            status: notification.data.status,
            // progress: notification.data.progress,
            // teamSize: notification.data.team?.length
          },
        };
      case "projectArchived":
        return {
          title: "Project Archived",
          description: `Project "${notification.data.projectName}" has been archived`,
          metadata: {
            // archivedBy: notification.data.archivedBy,
            archiveMethod: notification.data.archiveMethod,
          },
        };
      case "projectUnarchived":
        return {
          title: "Project Unarchived",
          description: `Project "${notification.data.projectName}" has been unarchived`,
          metadata: {
            // unarchiveBy: notification.data.unarchiveBy
          },
        };
      case "newEvent": {
        const eventTime = formatDateTime(
          notification.data.startTime,
          notification.data.endTime
        );
        return {
          title: "New Event",
          description: notification.data.message,
          datetime: eventTime,
        };
      }
      case "eventDeleted":
        return {
          title: "Event Cancelled",
          description: notification.data.message,
        };
      case "newChannel":
        return {
          title: "New Channel Created",
          description: notification.data.name,
          additionalInfo: notification.data.description,
        };
      case "newMembersInChannel":
        return {
          title: "Added to Channel",
          description: `You were added to "${
            notification.data.data?.name || notification.data.name
          }"`,
          metadata: {
            channelName: notification.data.data?.name || notification.data.name,
          },
        };
      case "newMemberInTask":
        return {
          title: "Added to Task",
          description: `You were added to "${notification.data.title}"`,
          metadata: {
            taskType: notification.data.type,
            status: notification.data.status,
            priority: getPriorityName(notification.data.priority),
            startDate: notification.data.startDate
              ? new Date(notification.data.startDate).toLocaleDateString()
              : "Not set",
            deadline: notification.data.deadline
              ? new Date(notification.data.deadline).toLocaleDateString()
              : "Not set",
            // projectId: notification.data.projectId
          },
          additionalInfo: notification.data.description,
        };
      case "removedMemberFromTask":
        return {
          title: "Removed from Task",
          description: `You were removed from "${notification.data.title}"`,
          metadata: {
            taskType: notification.data.type,
            status: notification.data.status,
            priority: getPriorityName(notification.data.priority),
            startDate: notification.data.startDate
              ? new Date(notification.data.startDate).toLocaleDateString()
              : "Not set",
            deadline: notification.data.deadline
              ? new Date(notification.data.deadline).toLocaleDateString()
              : "Not set",
            // projectId: notification.data.projectId
          },
          additionalInfo: notification.data.description,
        };
      case "removedFromChannel":
        return {
          title: "Removed from Channel",
          description: `You were removed from "${
            notification.data.name || notification.data.data?.name
          }"`,
        };
      case "channel deleted":
        return {
          title: "Channel Deleted",
          description: `Channel "${notification.data.name}" has been deleted`,
        };
      case "newMessage":
        return {
          title: "New Message",
          description: notification.data.content || notification.data.message,
          metadata: {
            sender: notification.data.sender
              ? `${notification.data.sender.name.first} ${notification.data.sender.name.last}`
              : undefined,
            // channel: notification.data.channelId ? 'Channel Message' : 'Direct Message'
          },
        };
      case "mention":
        return {
          title: "New Mention",
          description: `${notification.data.email} mentioned you: ${notification.data.messageId}`,
        };
      case "task_flowChart_add":
      case "task_Notes_add":
        return {
          title:
            notification.type === "task_flowChart_add"
              ? "Flow Chart Updated"
              : "Task Notes Updated",
          description: `${
            notification.type === "task_flowChart_add" ? "Flow chart" : "Notes"
          } added to "${notification.data.taskTitle}"`,
          metadata: {
            // updatedBy: notification.data.updatedBy,
            // itemsCount: notification.data.itemsCount
          },
        };
      case "newMembersInProject":
        return {
          title: "Added to Project",
          description: `You were added to "${notification.data.data?.name}"`,
          metadata: {
            status: notification.data.data?.status,
            // progress: `${notification.data.data?.progress}%`,
            startDate: notification.data.data?.startDate
              ? new Date(notification.data.data.startDate).toLocaleDateString()
              : "Not set",
            deadline: notification.data.data?.deadline
              ? new Date(notification.data.data.deadline).toLocaleDateString()
              : "Not set",
            teamSize: notification.data.data?.team?.length || 0,
            // addedBy: notification.data.addedBy ? `${notification.data.addedBy.id}` : 'Unknown'
          },
          additionalInfo: notification.data.data?.description,
        };

      case "removedFromProject":
        return {
          title: "Removed from Project",
          description: `You were removed from "${notification.data.data?.name}"`,
          metadata: {
            status: notification.data.data?.status,
            // progress: `${notification.data.data?.progress}%`,
            startDate: notification.data.data?.startDate
              ? new Date(notification.data.data.startDate).toLocaleDateString()
              : "Not set",
            deadline: notification.data.data?.deadline
              ? new Date(notification.data.data.deadline).toLocaleDateString()
              : "Not set",
            teamSize: notification.data.data?.team?.length || 0,
          },
          additionalInfo: notification.data.data?.description,
        };
      case "project_Notes_add":
        return {
          title: "Project Notes Updated",
          description: `Notes added to "${notification.data.projectName}"`,
          metadata: {
            itemsCount: notification.data.itemsCount,
          },
        };

      case "project_Notes_remove":
        return {
          title: "Project Notes Removed",
          description: `Notes removed from "${notification.data.projectName}"`,
          metadata: {
            itemsCount: notification.data.itemsCount,
          },
        };

      case "project_flowChart_add":
        return {
          title: "Project Flow Chart Updated",
          description: `Flow chart added to "${notification.data.projectName}"`,
          metadata: {
            itemsCount: notification.data.itemsCount,
          },
        };

      case "project_flowChart_remove":
        return {
          title: "Project Flow Chart Removed",
          description: `Flow chart removed from "${notification.data.projectName}"`,
          metadata: {
            itemsCount: notification.data.itemsCount,
          },
        };

      case "task_flowChart_remove":
        return {
          title: "Task Flow Chart Removed",
          description: `Flow chart removed from "${notification.data.taskTitle}"`,
          metadata: {
            // updatedBy: notification.data.updatedBy,
            // itemsCount: notification.data.itemsCount
          },
        };
      case "newNotice":
        return {
          title: "New Comment",
          description: notification.data.content,
          metadata: {
            hasAttachments:
              notification.data.attachments &&
              notification.data.attachments.length > 0
                ? "Yes"
                : "No",
          },
        };
      default:
        return {
          title: notification.type,
          description: notification.data.message || notification.data.content,
        };
    }
  };

  const handleClose = (): void => {
    setModalOpen(false);
  };

  const content = getNotificationContent(selectedNotification);

  return (
    <ModalBlank
      id="notification-details-modal"
      modalOpen={modalOpen}
      setModalOpen={handleClose}
    >
      <div className="p-6 max-w-2xl w-full mx-auto">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
              {getNotificationIcon(selectedNotification?.type)}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                {content.title}
              </h2>
              <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                <Clock className="w-4 h-4" />
                <span>
                  {selectedNotification &&
                    new Date(selectedNotification.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-6 space-y-4">
          {/* Description Section */}
          {content.description && (
            <div className="text-gray-700 dark:text-gray-300">
              <p className="font-medium mb-2">Description</p>
              <p>{content.description}</p>
            </div>
          )}

          {/* DateTime Section */}
          {content.datetime && (
            <div className="border-t dark:border-gray-700 pt-4">
              <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-300">
                <Calendar className="w-4 h-4" />
                <span className="font-medium">{content.datetime.date}</span>
              </div>
              {content.datetime.timeRange && (
                <div className="flex items-center space-x-2 mt-2 text-gray-600 dark:text-gray-300">
                  <Clock className="w-4 h-4" />
                  <span>{content.datetime.timeRange}</span>
                </div>
              )}
            </div>
          )}

          {/* Additional Information Section */}
          {content.additionalInfo && (
            <div className="text-gray-700 dark:text-gray-300 border-t dark:border-gray-700 pt-4">
              <p className="font-medium mb-2">Additional Information</p>
              <p className="whitespace-pre-line">{content.additionalInfo}</p>
            </div>
          )}

          {/* Metadata Section */}
          {content.metadata && Object.keys(content.metadata).length > 0 && (
            <div className="border-t dark:border-gray-700 pt-4">
              <p className="font-medium mb-2 text-gray-700 dark:text-gray-300">
                Details
              </p>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2">
                {Object.entries(content.metadata).map(
                  ([key, value]) =>
                    value && (
                      <div key={key} className="col-span-2 sm:col-span-1">
                        <dt className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                          {key.replace(/([A-Z])/g, " $1").trim()}
                        </dt>
                        <dd className="text-sm text-gray-700 dark:text-gray-300">
                          {typeof value === "object"
                            ? JSON.stringify(value)
                            : value.toString()}
                        </dd>
                      </div>
                    )
                )}
              </dl>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-3">
          <button
            onClick={handleClose}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 rounded-lg text-gray-700 dark:text-gray-300 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </ModalBlank>
  );
};

export default memo(NotificationDetailsModal);
