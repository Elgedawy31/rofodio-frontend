// @ts-nocheck
import React, { useState, useRef, useEffect } from "react";
import { EventSourcePolyfill } from "event-source-polyfill";
import Cookies from "js-cookie";
import { Link, useNavigate } from "react-router-dom";
import Transition from "../components/Transition";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import showToast from "../components/showToast"
import { Bell, Clock, Mail, MailOpen } from "lucide-react";
import {
  getNotificationIcon,
  notificationName,
} from "../../utils/notificationsUtils";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";
import {
  readMailBox,
} from "@rofodio/store/email-slice";
// Extend the EventSourcePolyfill type to include addEventListener
declare module "event-source-polyfill" {
  interface EventSourcePolyfill {
    addEventListener(type: string, listener: (event: MessageEvent) => void): void;
    removeEventListener(type: string, listener: (event: MessageEvent) => void): void;
    onerror: (event: Event) => void;
  }
}

// Global variable to track SSE connection status
declare global {
  interface Window {
    __ROFODIO_SSE_CONNECTED__?: boolean;
    __ROFODIO_SSE_INSTANCE_COUNT__?: number;
    __ROFODIO_SSE_INSTANCE__?: EventSourcePolyfill | null;
  }
}

interface DropdownNotificationsProps {
  align?: "left" | "right";
  updateNotificationById: any;
}

interface User {
  id: string;
  name: {
    first: string;
    last: string;
  };
}

export interface NotificationData {
  title?: string;
  name?: string;
  message?: string;
  content?: string;
  description?: string;
  status?: string;
  priority?: number;
  startTime?: string | Date;
  endTime?: string | Date;
  deadline?: string | Date;
  startDate?: string | Date;
  type?: string;
  projectName?: string;
  taskTitle?: string;
  itemsCount?: number;
  archiveMethod?: string;
  updatedInfo?: {
    title?: string;
    startTime?: string | Date;
    endTime?: string | Date;
    requesterName?: string;
    requesterEmail?: string;
  };
  requesterInfo?: {
    name?: string;
    email?: string;
  };
  appointmentInfo?: {
    startTime?: string | Date;
    endTime?: string | Date;
    title?: string;
  };
  sender?: {
    name: {
      first: string;
      last: string;
    };
  };
  data?: {
    name?: string;
    status?: string;
    startDate?: string | Date;
    deadline?: string | Date;
    team?: any[];
    description?: string;
  };
  attachments?: any[];
  [key: string]: any;
}

interface NotificationInterface {
  id?: string;
  type: string;
  data: NotificationData;
  createdAt: string | Date;
  isRead?: boolean;
  [key: string]: any;
}

// Define the root state type
interface RootState {
  auth: {
    users: User[];
  };
}

// Define the dispatch type
type AppDispatch = ThunkDispatch<RootState, unknown, AnyAction>;

function DropdownNotifications({
  align = "right",
  updateNotificationById
}: DropdownNotificationsProps) {
  const navigate = useNavigate()
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationInterface[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const notificationSound = useRef(new Audio("../notificationSound.mp3"));


  const lastSeenNotificationId = useRef<string | null>(null);

  const trigger = useRef<HTMLButtonElement>(null);
  const dropdown = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch<AppDispatch>();
  const { users } = useSelector((state: RootState) => state.auth ?? {});
  const { box, emails } = useSelector(
    (state: RootState) => state.email
  );
  const abortControllerRef = useRef<AbortController | null>(null);

  // close on click outside
  useEffect(() => {
    const clickHandler = (event: MouseEvent) => {
      if (!dropdown.current) return;
      const target = event.target as Node;
      if (
        !dropdownOpen ||
        dropdown.current.contains(target) ||
        (trigger.current && trigger.current.contains(target))
      )
        return;
      setDropdownOpen(false);
    };
    document.addEventListener("click", clickHandler);
    return () => document.removeEventListener("click", clickHandler);
  });

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = (event: KeyboardEvent) => {
      if (!dropdownOpen || event.keyCode !== 27) return;
      setDropdownOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  });

  // Function to get auth token
  const getAuthToken = () => Cookies.get("token");

  // Function to handle notification updates
  const handleNotificationData = (data: any) => {
    try {
      // console.log("Processing notification data:", data);

      // Handle both array and single object formats
      if (Array.isArray(data)) {
        //console.log("Processing array of notifications");
        setNotifications(data);

        // Check if we have new notifications to play sound
        if (data.length > 0) {
          const latestNotification = data[0];
          if (
            latestNotification.id &&
            latestNotification.id !== lastSeenNotificationId.current
          ) {
            lastSeenNotificationId.current = latestNotification.id;
          }
        }
      } else if (data && typeof data === "object" && data.id) {
        //  console.log("Processing single notification object");
        playNotificationSound();
        setNotifications(prevNotifications => [data, ...prevNotifications]);
        // Show toast notification
        showToast(`${notificationName(data.type)}`, "notification");
        // Update the last seen notification ID
        lastSeenNotificationId.current = data.id;
      }
    } catch (error) {
      console.error("Error processing notification data:", error);
    }
  };

  // Function to play notification sound
  const playNotificationSound = () => {
    try {
      // console.log("Playing notification sound");
      notificationSound.current.play();
    } catch (err) {
      // console.log("Error playing sound:", err);
    }
  };

  // Function to connect to SSE
  const connectToSSE = () => {
    if (typeof window !== 'undefined' && !window.__ROFODIO_SSE_INSTANCE__) {
      try {
        const token = getAuthToken();
        if (!token) {
          console.error("No auth token available for SSE connection");
          return;
        }

        const url = `${import.meta.env.VITE_API_BASE_URL}/notifications/stream?page=0&limit=6`;

        //  console.log("Connecting to SSE:", url);

        const eventSource = new EventSourcePolyfill(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Handle connected event
        eventSource.addEventListener("connected", (event: MessageEvent) => {
          try {
            const data = JSON.parse(event.data);
            // console.log("Connected to notifications:", data);
            setIsConnected(data.connected);
            setError(null);
          } catch (error) {
            console.error("Error parsing connected event data:", error);
          }
        });

        // Handle notifications event
        eventSource.addEventListener("notifications", (event: MessageEvent) => {
          try {
            const data = JSON.parse(event.data);
            handleNotificationData(data);
          } catch (error) {
            console.error("Error parsing notifications event data:", error);
          }
        });

        eventSource.onmessage = (event: MessageEvent) => {
          console.log("Default event received:", event.data);
          const data = JSON.parse(event.data);
          console.log(data)
          handleNotificationData(data);
        };

        // Handle heartbeat
        eventSource.addEventListener("heartbeat", (event: MessageEvent) => {
          console.log("Received heartbeat");
        });

        // Handle error event
        eventSource.onerror = (error: Event) => {
          console.error("Error with SSE connection:", error);
          setIsConnected(false);
          setError("Failed to connect to notifications");

          // Clean up the connection
          if (window.__ROFODIO_SSE_INSTANCE__) {
            window.__ROFODIO_SSE_INSTANCE__.close();
            window.__ROFODIO_SSE_INSTANCE__ = null;
            window.__ROFODIO_SSE_CONNECTED__ = false;
          }

          // Try to reconnect after a delay
          setTimeout(() => {
            if (!window.__ROFODIO_SSE_CONNECTED__) {
              connectToSSE();
            }
          }, 5000);
        };

        // Store the event source instance
        window.__ROFODIO_SSE_INSTANCE__ = eventSource;
        window.__ROFODIO_SSE_CONNECTED__ = true;
      } catch (error) {
        console.error("Error creating SSE connection:", error);
        setError("Failed to initialize notification connection");
      }
    }
  };

  // Function to disconnect from SSE
  const disconnectFromSSE = () => {
    if (typeof window !== 'undefined' && window.__ROFODIO_SSE_INSTANCE__) {
      window.__ROFODIO_SSE_INSTANCE__.close();
      window.__ROFODIO_SSE_INSTANCE__ = null;
      window.__ROFODIO_SSE_CONNECTED__ = false;
      setIsConnected(false);
    }
  };

  // Initialize SSE connection
  useEffect(() => {
    // Initialize instance count if not already set
    if (typeof window !== 'undefined') {
      window.__ROFODIO_SSE_INSTANCE_COUNT__ = window.__ROFODIO_SSE_INSTANCE_COUNT__ || 0;
      window.__ROFODIO_SSE_INSTANCE_COUNT__++;

      // Connect to SSE only if not already connected
      if (!window.__ROFODIO_SSE_CONNECTED__) {
        connectToSSE();
      }
    }

    // Disconnect from SSE only when the last instance is unmounted
    return () => {
      if (typeof window !== 'undefined' && window.__ROFODIO_SSE_INSTANCE_COUNT__) {
        window.__ROFODIO_SSE_INSTANCE_COUNT__--;

        if (window.__ROFODIO_SSE_INSTANCE_COUNT__ === 0) {
          disconnectFromSSE();
        }
      }
    };
  }, []);

  // Function to handle marking a notification as read
  const markNotificationAsRead = (notificationId: string | undefined) => {
    if (notificationId) {
      // Update the notification in the local state
      setNotifications(prevNotifications => {
        return prevNotifications.map(notification => {
          if (notification.id === notificationId) {
            return { ...notification, isRead: true };
          }
          return notification;
        });
      });

      // Also update in the backend
      dispatch(
        updateNotificationById({
          id: notificationId,
          update: { isRead: true },
        })
      );
    }
  };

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

  // Combine notifications and email notifications, sort by date
  const combinedNotifications = [...notifications, ...emailNotifications]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Check if there are any unread notifications or emails
  const hasUnreadNotifications = combinedNotifications?.some(
    item => item.isRead === false || (!item.isRead && item.isEmail)
  );

  useEffect(() => {
    abortControllerRef.current = new AbortController();

    const fetchEmails = () => {
      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      if (box && userData?.email) {
        dispatch(
          readMailBox({
            box,
            page: 1,
            limit: 10,
            signal: abortControllerRef.current.signal,
          })
        );
      }
    }
    fetchEmails();

    const interval = setInterval(() => {
      fetchEmails()
    }, 120000)

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="relative inline-flex">
      <button
        ref={trigger}
        className={`w-8 h-8 flex items-center justify-center hover:bg-gray-100 lg:hover:bg-gray-200 dark:hover:bg-gray-700/50 dark:lg:hover:bg-gray-800 rounded-full ${dropdownOpen ? "bg-gray-200 dark:bg-gray-800" : ""
          }`}
        aria-haspopup="true"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        aria-expanded={dropdownOpen}
      >
        <span className="sr-only">Notifications</span>
        <Bell size={18} />
        {hasUnreadNotifications && (
          <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 border-2 border-gray-100 dark:border-gray-900 rounded-full"></div>
        )}
      </button>

      <Transition
        className={`max-h-[400px] overflow-y-auto custom-scrollbar origin-top-right z-10 absolute top-full -mr-48 sm:mr-0 min-w-80 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 py-1.5 rounded-lg shadow-lg overflow-hidden mt-1 ${align === "right" ? "right-0" : "left-0"
          }`}
        show={dropdownOpen}
        enter="transition ease-out duration-200 transform"
        enterStart="opacity-0 -translate-y-2"
        enterEnd="opacity-100 translate-y-0"
        leave="transition ease-out duration-200"
        leaveStart="opacity-100"
        leaveEnd="opacity-0"
      >
        <div
          ref={dropdown}
          onFocus={() => setDropdownOpen(true)}
          onBlur={() => setDropdownOpen(false)}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-sm font-semibold">Notifications</h2>
            {error && (
              <span className="text-xs text-red-500">{error}</span>
            )}
          </div>

          {/* Combined Notification and Email List */}
          {combinedNotifications.length > 0 ? (
            combinedNotifications.map((item) => (
              <div
                key={item.id}
                className={`flex items-start p-4 hover:bg-gray-50 dark:hover:bg-gray-700/20 cursor-pointer border-b border-gray-100 dark:border-gray-700/50 ${!item.isRead ? (item.isEmail ? "bg-green-50/50 dark:bg-green-900/10" : "bg-blue-50/50 dark:bg-blue-900/10") : ""
                  }`}
                onClick={() => item.isEmail ? handleEmailClick(item.data.email) : markNotificationAsRead(item?.id)}
              >
                {/* Icon section */}
                <div className="mr-3 flex-shrink-0 mt-1">
                  {item.isEmail ? (
                    <Mail className="h-4 w-4 text-green-600 dark:text-green-400" />
                  ) : (
                    getNotificationIcon(item.type)
                  )}
                </div>

                {/* Content section */}
                <div className="flex-grow">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-semibold text-sm text-gray-800 dark:text-gray-100">
                      {item.isEmail ? "New Email" : notificationName(item.type)}
                    </h3>
                    <div className="flex items-center text-xs text-gray-400 dark:text-gray-500 ml-2">
                      <Clock className="h-3 w-3 mr-1" />
                      {moment.utc(item?.createdAt).local().fromNow()}
                    </div>
                  </div>

                  {item.isEmail ? (
                    <>
                      <p className="text-xs text-gray-600 dark:text-gray-300 mb-1">
                        <span className="font-medium">From:</span> {truncateText(item.data.from, 30)}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-300 mb-1">
                        <span className="font-medium">Subject:</span> {truncateText(item.data.subject, 40)}
                      </p>
                    </>
                  ) : (
                    item?.data?.message && (
                      <p className="text-xs text-gray-600 dark:text-gray-300 mb-1">
                        {item?.data?.message}
                      </p>
                    )
                  )}

                  <div className="flex items-center mt-1">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {moment(item?.createdAt).format("MMMM DD, YYYY, h:mm A")}
                    </span>

                    {!item?.isRead && (
                      <div className="ml-2">
                        <div className={`w-2 h-2 ${item.isEmail ? 'bg-green-500' : 'bg-blue-500'} rounded-full`}></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="py-6 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">No notifications or emails yet</p>
            </div>
          )}

          {/* Footer */}
          <div className="pt-2 text-center border-t border-gray-200 dark:border-gray-700">
            <button className="text-xs font-semibold text-blue-500 hover:text-blue-600 dark:hover:text-blue-400">
              <Link to={"/teamApp/notifications"}>View all notifications</Link>
            </button>
          </div>
        </div>
      </Transition>
    </div>
  );
}

export default DropdownNotifications;
