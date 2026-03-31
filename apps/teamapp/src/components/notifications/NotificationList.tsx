import React from "react";
import { NotificationItem } from "./NotificationItem";

interface NotificationListProps {
  notifications: any[];
  onNotificationClick: (notification: any) => void;
  isLoading?: boolean;
}

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  onNotificationClick,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="py-8 text-center text-gray-500 dark:text-gray-400">
        Loading notifications...
      </div>
    );
  }

  if (notifications?.length === 0) {
    return (
      <div className="py-8 text-center text-gray-500 dark:text-gray-400">
        No notifications or emails yet
      </div>
    );
  }

  return (
    <>
      {notifications?.map((notification: any, index: number) => (
        <NotificationItem
          key={notification._id || index}
          notification={notification}
          onClick={onNotificationClick}
          isLast={index === notifications.length - 1}
        />
      ))}
    </>
  );
};
