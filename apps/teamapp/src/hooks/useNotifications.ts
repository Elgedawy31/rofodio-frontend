import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getAllNotifications } from "@rofodio/store/notification-slice";
import { readMailBox } from "@rofodio/store/email-slice";
import { AppDispatch, RootState } from "@/store/Store";
import { transformEmailsToNotifications } from "../utils/notificationTransforms";
import { createNotificationRouter } from "../utils/notificationRouter";
import { NOTIFICATIONS_CONFIG } from "../constants/notifications";

export const useNotifications = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Selectors
  const { emails, box } = useSelector((state: RootState) => state.email);
  const { user } = useSelector((state: RootState) => state.auth);
  const { notifications, notificationsTotalPages, notificationsTotalCount } =
    useSelector((state: RootState) => state.notifications);

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      setIsLoading(true);
      try {
        await dispatch(
          getAllNotifications({
            page: currentPage,
            limit: NOTIFICATIONS_CONFIG.PAGE_SIZE,
          })
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();
  }, [currentPage, dispatch]);

  // Fetch emails
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData") || "{}");
    if (box && userData?.email) {
      dispatch(
        readMailBox({
          box,
          page: 1,
          limit: NOTIFICATIONS_CONFIG.EMAIL_LIMIT,
        })
      );
    }
  }, [dispatch, box]);

  // Transform and combine notifications
  const recentUnreadEmails =
    emails
      ?.filter((email) => !email.seen)
      .slice(0, NOTIFICATIONS_CONFIG.MAX_RECENT_EMAILS) || [];

  const emailNotifications = transformEmailsToNotifications(recentUnreadEmails);

  const combinedNotifications = [
    ...(notifications || []),
    ...emailNotifications,
  ].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const totalCombinedCount =
    (notificationsTotalCount || 0) + recentUnreadEmails.length;

  // Handlers
  const handlePageChange = (page: number): void => {
    setCurrentPage(page);
  };

  const handleNotificationClick = (notification: any): void => {
    const router = createNotificationRouter(navigate, user);
    router.route(notification);
  };

  return {
    combinedNotifications,
    totalCombinedCount,
    currentPage,
    totalPages: notificationsTotalPages,
    isLoading,
    handlePageChange,
    handleNotificationClick,
  };
};
