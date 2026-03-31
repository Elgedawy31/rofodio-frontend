import React, { useState, useEffect } from "react";
import { BellIcon, Loader2, Trash2, TrashIcon, Mail, Clock } from "lucide-react";
import axios from "axios";
import Cookies from "js-cookie";
import { useDispatch, useSelector } from "react-redux";
import {
  FilterType,
  NotificationContent,
  NotificationInterface,
} from "@rofodio/types/notification";
import showToast from "@rofodio/utils/show-toast";
import { readMailBox } from "@rofodio/store/email-slice";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";
import moment from "moment";
import { useNavigate } from "react-router-dom";
// import RemoveAllNotificationsModal from './RemoveAllNotificationsModal';

interface NotificationCardProps {
  className?: string;
  setNotificationDetailsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedNotification: React.Dispatch<
    React.SetStateAction<NotificationInterface | null>
  >;
  setRemoveModalOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  triggerRefresh?: number;
}

// Define the root state type
interface RootState {
  email: {
    emails: any[];
    box: string;
  };
}

// Define the dispatch type
type AppDispatch = ThunkDispatch<RootState, unknown, AnyAction>;

const NotificationCard: React.FC<NotificationCardProps> = ({
  className,
  setNotificationDetailsOpen,
  setSelectedNotification,
  setRemoveModalOpen,
  triggerRefresh,
}) => {
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState<NotificationInterface[]>(
    []
  );
  const [allFilteredNotifications, setAllFilteredNotifications] = useState<
    NotificationInterface[]
  >([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [filter, setFilter] = useState<FilterType>("all");
  const [page, setPage] = useState<number>(1);
  const [hasMorePages, setHasMorePages] = useState<boolean>(true);

  // Redux integration for emails
  const dispatch = useDispatch<AppDispatch>();
  const { emails, box } = useSelector((state: RootState) => state.email);

  // Get recent unread emails (limit to 5 most recent)
  const recentUnreadEmails = emails?.filter(email => !email.seen).slice(0, 5) || [];

  // Function to truncate text
  const truncateText = (text: string, maxLength: number = 50) => {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
  };

  // Function to handle email click (mark as read)
  const handleEmailClick = (email: any) => {
    navigate(`/email/email/${email?.uid}`)
  };


  // Convert emails to notification-like format and combine with notifications
  const emailNotifications = recentUnreadEmails.map(email => ({
    _id: `email-${email.uid}`,
    id: `email-${email.uid}`,
    type: 'email',
    data: {
      message: `From: ${email.from}`,
      subject: email.subject,
      from: email.from,
      email: email
    },
    createdAt: email.date,
    isRead: email.seen,
    isEmail: true
  }));

  // Combine notifications and email notifications based on current filter
  const combinedNotifications = (() => {
    if (filter === "email") {
      // Only show emails for email filter
      return emailNotifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (filter === "all") {
      // Show both notifications and emails for "all" filter
      return [...notifications, ...emailNotifications]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      // For other filters, only show notifications (already filtered by fetchNotifications)
      return notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  })();

  // Fetch emails on component mount
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData") || "{}");
    if (box && userData?.email) {
      dispatch(
        readMailBox({
          box,
          page: 1,
          limit: 10,
        })
      );
    }
  }, [dispatch, box]);

  // Helper function to filter notifications by type
  const filterNotificationsByType = (notifications: NotificationInterface[], filterType: FilterType) => {
    if (filterType === "all") return notifications;

    return notifications.filter((notification) => {
      switch (filterType) {
        case "channel":
          return [
            "newChannel",
            "newMembersInChannel",
            "removedFromChannel",
            "channel deleted",
          ].includes(notification.type);
        case "project":
          return [
            "project",
            "projectDeleted",
            "projectUpdated",
            "newProject",
            "newMembersInProject",
            "removedFromProject",
            "projectArchived",
            "projectUnarchived",
            "project_Notes_add",
            "project_Notes_remove",
            "project_flowChart_add",
            "project_flowChart_remove",
          ].includes(notification.type);
        case "task":
          return [
            "newTask",
            "subTasks_added",
            "newMemberInTask",
            "removedMemberFromTask",
            "newIndependentTask",
            "newNotice",
            "notice updated",
            "updatedNotice",
            "notice deleted",
            "deletedNotice",
            "newNoticeToProject",
            "task_flowChart_remove",
          ].includes(notification.type);
        case "message":
          return ["newMessage", "message", "mention"].includes(notification.type);
        case "appointment":
          return [
            "newAppointment",
            "appointmentScheduled",
            "appointmentDeleted",
            "meetingInvite",
            "newEvent",
            "eventDeleted",
            "appointmentCreated",
            "appointmentUpdated",
            "appointmentInvite",
            "newBooking",
          ].includes(notification.type);
        default:
          return true;
      }
    });
  };

  // Fetch notifications function - simplified and optimized
  const fetchNotifications = async (currentPage = 1) => {
    try {
      setLoading(true);

      // For "email" filter, don't fetch notifications at all
      if (filter === "email") {
        setNotifications([]);
        setAllFilteredNotifications([]);
        setHasMorePages(false);
        setLoading(false);
        return;
      }

      const token = Cookies.get("token");

      // For "all" filter, just fetch the requested page
      if (filter === "all") {
        const { data } = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/notifications?page=${currentPage}&limit=6`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setNotifications(data.notifications);
        setHasMorePages(currentPage < data.totalPages);
        return;
      }

      // For filtered cases, fetch more data to ensure we have enough filtered results
      // But limit the maximum pages to prevent excessive requests
      const maxPagesToFetch = 5; // Reasonable limit
      let allNotifications: NotificationInterface[] = [];
      let currentPageToFetch = 1;
      let totalPages = 1;

      // Fetch pages until we have enough filtered results or reach the limit
      while (currentPageToFetch <= maxPagesToFetch && currentPageToFetch <= totalPages) {
        const { data } = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/notifications?page=${currentPageToFetch}&limit=20`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        allNotifications = [...allNotifications, ...data.notifications];
        totalPages = data.totalPages;
        currentPageToFetch++;

        // If we have enough notifications for several pages, break early
        if (allNotifications.length >= 50) break;
      }

      // Filter all collected notifications
      const filteredNotifications = filterNotificationsByType(allNotifications, filter);

      setAllFilteredNotifications(filteredNotifications);

      // Set current page notifications
      const startIndex = (currentPage - 1) * 6;
      const endIndex = startIndex + 6;
      setNotifications(filteredNotifications.slice(startIndex, endIndex));
      setHasMorePages(filteredNotifications.length > endIndex);

    } catch (error) {
      showToast("Error fetching notifications", "error");
      setHasMorePages(false);
    } finally {
      setLoading(false);
    }
  };

  // Add loading state to prevent multiple simultaneous requests
  const [isFetching, setIsFetching] = useState(false);

  // Optimized fetch function with request deduplication
  const fetchNotificationsOptimized = async (currentPage = 1) => {
    if (isFetching) return; // Prevent multiple simultaneous requests
    setIsFetching(true);
    try {
      await fetchNotifications(currentPage);
    } finally {
      setIsFetching(false);
    }
  };

  // Handle triggerRefresh changes
  useEffect(() => {
    if (triggerRefresh !== undefined) {
      setNotifications([]);
      setPage(1);
      setAllFilteredNotifications([]);
      fetchNotificationsOptimized(1);
    }
  }, [triggerRefresh]);

  // Handle page changes for "all" filter only
  useEffect(() => {
    if (filter === "all" && page > 1) {
      fetchNotificationsOptimized(page);
    }
  }, [page, filter]);

  // Handle filter changes
  useEffect(() => {
    setPage(1);
    setAllFilteredNotifications([]);
    setNotifications([]);
    setHasMorePages(false);
    fetchNotificationsOptimized(1);
  }, [filter]);

  const formatTime = (dateString: string | Date): string => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const getNotificationContent = (
    notification: NotificationInterface
  ): NotificationContent => {
    switch (notification.type) {
      case "newTask":
        return {
          title: "New Task Assigned",
          description: notification.data.title || "",
        };
      case "newIndependentTask":
        return {
          title: "New Independent Task",
          description: notification.data.title || "",
        };
      case "subTasks_added":
        return {
          title: "Subtasks Added",
          description: `New subtasks added to "${notification.data.title || ""
            }"`,
        };
      case "appointmentScheduled": {
        if (notification.data.updatedInfo) {
          const { startTime, endTime } = notification.data.updatedInfo;
          const start = startTime
            ? new Date(startTime).toLocaleTimeString()
            : "";
          const end = endTime ? new Date(endTime).toLocaleTimeString() : "";
          return {
            title: "Appointment Updated",
            description: `${notification.data.message || ""
              } (${start} - ${end})`,
          };
        }
        // Handle new appointment request case
        if (notification.data.requesterInfo) {
          const start = notification.data.startTime
            ? new Date(notification.data.startTime).toLocaleTimeString()
            : "";
          const end = notification.data.endTime
            ? new Date(notification.data.endTime).toLocaleTimeString()
            : "";
          return {
            title: "New Appointment Request",
            description: `${notification.data.message || ""
              } (${start} - ${end})`,
          };
        }
        // Handle regular appointment case
        const start = notification.data.startTime
          ? new Date(notification.data.startTime).toLocaleTimeString()
          : "";
        const end = notification.data.endTime
          ? new Date(notification.data.endTime).toLocaleTimeString()
          : "";
        return {
          title: "New Appointment",
          description: `${notification.data.message || ""} (${start} - ${end})`,
        };
      }
      case "appointmentDeleted": {
        if (notification.data.appointmentInfo) {
          const { startTime, endTime } = notification.data.appointmentInfo;
          const start = startTime
            ? new Date(startTime).toLocaleTimeString()
            : "";
          const end = endTime ? new Date(endTime).toLocaleTimeString() : "";
          return {
            title: "Appointment Cancelled",
            description: `${notification.data.message || ""
              } (${start} - ${end})`,
          };
        }
        return {
          title: "Appointment Cancelled",
          description: notification.data.message || "",
        };
      }
      case "newAppointment": {
        const startTime = notification.data.startTime
          ? new Date(notification.data.startTime).toLocaleTimeString()
          : "";
        const endTime = notification.data.endTime
          ? new Date(notification.data.endTime).toLocaleTimeString()
          : "";
        return {
          title: "New Appointment",
          description: `${notification.data.message || ""
            } (${startTime} - ${endTime})`,
        };
      }
      case "project":
        return {
          title: "Project Notification",
          description: notification.data.message || notification.data.name || "",
        };
      case "projectDeleted":
        return {
          title: "Project Deleted",
          description: notification.data.message || notification.data.name || "",
        };
      case "projectUpdated":
        return {
          title: "Project Updated",
          description: notification.data.message || notification.data.name || "",
        };
      case "newProject":
        return {
          title: "New Project Created",
          description: notification.data.name || "",
        };
      case "newChannel":
        return {
          title: "New Channel Created",
          description: notification.data.name || "",
        };
      case "newMembersInChannel":
        return {
          title: "Added to Channel",
          description: `You were added to "${notification.data.name || ""}"`,
        };
      case "removedFromChannel":
        return {
          title: "Removed from Channel",
          description: `You were removed from "${notification.data.name ||
            (notification.data.data && notification.data.data.name) ||
            ""
            }"`,
        };
      case "newMessage":
        return {
          title: "New Message",
          description:
            notification.data.content || notification.data.message || "",
        };
      case "newNotice":
        return {
          title: "New Comment",
          description: notification.data.content || "",
        };
      case "newMembersInProject":
        return {
          title: "Added to Project",
          description: `You were added to "${(notification.data.data && notification.data.data.name) ||
            notification.data.name ||
            ""
            }"`,
        };
      case "removedFromProject":
        return {
          title: "Removed from Project",
          description: `You were removed from "${(notification.data.data && notification.data.data.name) ||
            notification.data.name ||
            ""
            }"`,
        };
      case "projectArchived":
        return {
          title: "Project Archived",
          description: `Project "${notification.data.projectName || ""
            }" has been archived`,
        };
      case "projectUnarchived":
        return {
          title: "Project Unarchived",
          description: `Project "${notification.data.projectName || ""
            }" has been unarchived`,
        };
      case "newMemberInTask":
        return {
          title: "Added to Task",
          description: `You were added to "${notification.data.title || ""}"`,
        };
      case "removedMemberFromTask":
        return {
          title: "Removed from Task",
          description: `You were removed from "${notification.data.title || ""
            }"`,
        };
      case "meetingInvite":
        return {
          title: "Meeting Invitation",
          description: notification.data.message || "",
        };
      case "newNoticeToProject":
        return {
          title: "Project Comment",
          description: notification.data.content || "",
        };
      case "mention":
        return {
          title: "New Mention",
          description: `${notification.data.email || ""} mentioned you: ${notification.data.messageId || ""
            }`,
        };
      case "newEvent": {
        const eventStartTime = notification.data.startTime
          ? new Date(notification.data.startTime).toLocaleTimeString()
          : "";
        const eventEndTime = notification.data.endTime
          ? new Date(notification.data.endTime).toLocaleTimeString()
          : "";
        return {
          title: "New Event",
          description: `${notification.data.message || ""
            } (${eventStartTime} - ${eventEndTime})`,
        };
      }
      case "eventDeleted":
        return {
          title: "Event Cancelled",
          description: notification.data.message || "",
        };
      case "channel deleted":
        return {
          title: "Channel Deleted",
          description: `Channel "${notification.data.name || ""
            }" has been deleted`,
        };
      case "notice updated":
      case "updatedNotice":
        return {
          title: "Comment Updated",
          description: notification.data.content || "",
        };
      case "notice deleted":
      case "deletedNotice":
        return {
          title: "Comment Deleted",
          description: `Comment has been deleted`,
        };
      case "message":
        return {
          title: "New Message",
          description: notification.data.message || "",
        };
      case "task_flowChart_add":
        return {
          title: "Flow Chart Updated",
          description: `Flow chart added to "${notification.data.taskTitle || ""
            }"`,
        };
      case "task_Notes_add":
        return {
          title: "Task Notes Updated",
          description: `Notes added to "${notification.data.taskTitle || ""}"`,
        };
      case "project_Notes_add":
        return {
          title: "Project Notes Updated",
          description: `Notes added to "${notification.data.projectName || ""
            }"`,
        };
      case "project_Notes_remove":
        return {
          title: "Project Notes Removed",
          description: `Notes removed from "${notification.data.projectName || ""
            }"`,
        };
      case "project_flowChart_add":
        return {
          title: "Project Flow Chart Updated",
          description: `Flow chart added to "${notification.data.projectName || ""
            }"`,
        };
      case "project_flowChart_remove":
        return {
          title: "Project Flow Chart Removed",
          description: `Flow chart removed from "${notification.data.projectName || ""
            }"`,
        };
      case "task_flowChart_remove":
        return {
          title: "Task Flow Chart Removed",
          description: `Flow chart removed from "${notification.data.taskTitle || ""
            }"`,
        };
      case "appointmentCreated": {
        const createdStartTime = notification.data.startTime
          ? new Date(notification.data.startTime).toLocaleTimeString()
          : "";
        const createdEndTime = notification.data.endTime
          ? new Date(notification.data.endTime).toLocaleTimeString()
          : "";
        return {
          title: "Appointment Created",
          description: `${notification.data.message || ""
            } (${createdStartTime} - ${createdEndTime})`,
        };
      }
      case "appointmentUpdated": {
        const updatedStartTime = notification.data.startTime
          ? new Date(notification.data.startTime).toLocaleTimeString()
          : "";
        const updatedEndTime = notification.data.endTime
          ? new Date(notification.data.endTime).toLocaleTimeString()
          : "";
        return {
          title: "Appointment Updated",
          description: `${notification.data.message || ""
            } (${updatedStartTime} - ${updatedEndTime})`,
        };
      }
      case "appointmentInvite": {
        const inviteStartTime = notification.data.startTime
          ? new Date(notification.data.startTime).toLocaleTimeString()
          : "";
        const inviteEndTime = notification.data.endTime
          ? new Date(notification.data.endTime).toLocaleTimeString()
          : "";
        return {
          title: "Appointment Invitation",
          description: `${notification.data.message || ""
            } (${inviteStartTime} - ${inviteEndTime})`,
        };
      }
      case "newBooking":
        return {
          title: "New Booking",
          description: `${notification.data.message || ""} by ${notification.data.guestName || ""
            }`,
        };
      default:
        return {
          title: notification.type,
          description: "New notification",
        };
    }
  };

  // Use combinedNotifications directly since filtering is already handled
  const filteredNotifications = combinedNotifications;

  const deleteNotification = async (notificationId: string): Promise<void> => {
    try {
      const token = Cookies.get("token");
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/notifications/user`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          data: {
            notificationId: notificationId,
          },
        }
      );
      // Refetch current page after successful deletion
      fetchNotificationsOptimized(page);
    } catch (error) {
      showToast("Error deleting notification", "error");
    }
  };

  const markAsRead = async (
    notificationId: string,
    isRead: boolean,
    notification: NotificationInterface
  ): Promise<void> => {
    console.log('NOTIFICATION TYPE:', notification.type);
    console.log('FULL NOTIFICATION:', notification);
    setNotificationDetailsOpen(true);
    setSelectedNotification(notification);
  };

  return (
    <div
      className={`bg-[#FCFCFD] dark:bg-[#1F2937] rounded-xl   h-full flex flex-col ${className ? className : ""
        }`}
    >
      <div className="p-6 flex flex-col h-full">
        {/* Header section */}
        <div className="flex flex-col mb-4">
          <div className="flex justify-between items-center mb-3 flex-wrap">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              Notifications
            </h3>
            {notifications?.length > 0 && setRemoveModalOpen && (
              <button
                onClick={() => setRemoveModalOpen(true)}
                className="flex items-center px-3 py-1 text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors"
              >
                <TrashIcon className="w-4 h-4 mr-1" />
                Delete All
              </button>
            )}
          </div>
          <select
            className="bg-transparent border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1 text-sm"
            value={filter}
            onChange={(e) => setFilter(e.target.value as FilterType)}
          >
            <option className='dark:bg-gray-800' value="all">All</option>
            <option className='dark:bg-gray-800' value="channel">Channel</option>
            <option className='dark:bg-gray-800' value="project">Project</option>
            <option className='dark:bg-gray-800' value="task">Task</option>
            <option className='dark:bg-gray-800' value="message">Messages</option>
            <option className='dark:bg-gray-800' value="appointment">Appointments</option>
            <option className='dark:bg-gray-800' value="email">Emails</option>
          </select>
        </div>

        <div className="flex-1 min-h-0 custom-scrollbar">
          <div className="h-full overflow-y-auto custom-scrollbar space-y-4 pb-4 ">
            {loading ? (
              <div className="flex justify-center py-4">
                <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
              </div>
            ) : (
              <>
                {filteredNotifications && filteredNotifications?.length > 0 ? (
                  filteredNotifications?.map(
                    (item: any) => {
                      if (item.isEmail) {
                        // Render email notification
                        return (
                          <div
                            key={item._id}
                            onClick={() => handleEmailClick(item.data.email)}
                            className="flex flex-row sm:flex-col md:flex-row md:flex-wrap items-start space-x-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors overflow-hidden group bg-blue-50 dark:bg-blue-900/10 cursor-pointer"
                          >
                            <div className="w-8 h-8 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center flex-shrink-0">
                              <Mail className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-slate-800 dark:text-slate-100 text-sm">
                                New Email
                              </p>
                              <p className="text-slate-500 dark:text-slate-400 text-sm truncate">
                                <span className="font-medium">From:</span> {truncateText(item.data.from, 30)}
                              </p>
                              <p className="text-slate-500 dark:text-slate-400 text-sm truncate">
                                <span className="font-medium">Subject:</span> {truncateText(item.data.subject, 40)}
                              </p>
                              <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">
                                {moment(item.createdAt).format("MMMM DD, YYYY, h:mm A")}
                              </p>
                            </div>
                          </div>
                        );
                      } else {
                        // Render regular notification
                        const content = getNotificationContent(item);
                        return (
                          <div
                            key={item._id}
                            onClick={() =>
                              markAsRead(
                                item._id || "",
                                item.isRead,
                                item
                              )
                            }
                            className={`flex flex-row sm:flex-col md:flex-row md:flex-wrap items-start space-x-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors overflow-hidden group ${!item.isRead
                              ? "bg-blue-50 dark:bg-blue-900/10"
                              : ""
                              }`}
                          >
                            <div className="w-8 h-8 bg-slate-100 dark:bg-slate-700 rounded-lg flex items-center justify-center flex-shrink-0">
                              <BellIcon className="w-4 h-4 text-slate-600 dark:text-slate-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-slate-800 dark:text-slate-100 text-sm">
                                {content.title}
                              </p>
                              <p className="text-slate-500 dark:text-slate-400 text-sm truncate">
                                {content.description}
                              </p>
                              <p className="text-slate-400 dark:text-slate-500 text-xs mt-1">
                                {moment(item.createdAt).format("MMMM DD, YYYY, h:mm A")}
                              </p>
                            </div>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                deleteNotification(item.id || "");
                              }}
                              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-slate-100 dark:hover:bg-slate-600 rounded-full"
                              aria-label="Delete notification"
                            >
                              <Trash2 className="w-4 h-4 text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300" />
                            </button>
                          </div>
                        );
                      }
                    }
                  )
                ) : (
                  <div className="text-sm text-slate-500 dark:text-slate-400 text-center py-5">
                    No notifications found
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {notifications && notifications?.length > 0 && (
          <div className="flex items-center pt-4 border-t border-slate-200 dark:border-slate-700 flex-wrap justify-center gap-1">
            <button
              onClick={() => {
                const prevPage = Math.max(1, page - 1);
                if (filter === "all") {
                  setPage(prevPage);
                  // fetchNotifications will be called by useEffect
                } else {
                  setPage(prevPage);
                  const startIndex = (prevPage - 1) * 6;
                  setNotifications(
                    allFilteredNotifications.slice(startIndex, startIndex + 6)
                  );
                  setHasMorePages(
                    allFilteredNotifications?.length > prevPage * 6
                  );
                }
              }}
              disabled={page === 1 || isFetching}
              className="px-3 py-1 text-sm rounded-md bg-slate-100 dark:bg-slate-700 disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-slate-500">Page {page}</span>
            <button
              onClick={() => {
                const nextPage = page + 1;
                if (filter === "all") {
                  setPage(nextPage);
                  // fetchNotifications will be called by useEffect
                } else {
                  setPage(nextPage);
                  const startIndex = (nextPage - 1) * 6;
                  setNotifications(
                    allFilteredNotifications.slice(startIndex, startIndex + 6)
                  );
                  setHasMorePages(
                    allFilteredNotifications?.length > nextPage * 6
                  );
                }
              }}
              disabled={
                isFetching ||
                (filter === "all" ? !hasMorePages : !hasMorePages || allFilteredNotifications?.length === 0)
              }
              className="px-3 py-1 text-sm rounded-md bg-slate-100 dark:bg-slate-700 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
      {/* <RemoveAllNotificationsModal
                modalOpen={removeModalOpen}
                setModalOpen={setRemoveModalOpen}
                handleRemove={handleRemove}
            /> */}
    </div>
  );
};

export default NotificationCard;
