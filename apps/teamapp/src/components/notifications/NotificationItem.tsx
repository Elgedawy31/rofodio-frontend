import React from "react";
import moment from "moment";
import { Clock, Mail } from "lucide-react";
import { truncateText } from '@rofodio/utils/truncate.tsx';
import { NOTIFICATIONS_CONFIG } from "../../constants/notifications";

interface NotificationItemProps {
  notification: any;
  onClick: (notification: any) => void;
  isLast?: boolean;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onClick,
  isLast = false,
}) => {
  const handleClick = () => {
    onClick(notification);
  };

  const handleEmailClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (notification.isEmail) {
      onClick(notification);
    }
  };

  return (
    <div
      className={`border-b border-gray-200 dark:border-gray-700/60 ${isLast ? "last:border-0" : ""
        } ${notification.isEmail ? "bg-green-50/30 dark:bg-green-900/5" : ""
        }`}
    >
      <div
        className="block py-4 px-6 hover:bg-gray-50 dark:hover:bg-gray-700/20 transition duration-150 cursor-pointer"
        onClick={notification.isEmail ? handleEmailClick : handleClick}
      >
        <div className="flex items-start">
          {/* Avatar/Icon */}
          <div className="mr-4 flex-shrink-0">
            {notification.isEmail ? (
              <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-700 flex items-center justify-center">
                <Mail className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            ) : notification?.createdBy?.avatar ? (
              <img
                src={notification?.createdBy?.avatar}
                alt={notification?.createdBy?.name || "User"}
                className="h-10 w-10 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                <span className="text-primary-700 dark:text-primary-300 font-medium text-sm">
                  {notification?.createdBy?.name?.charAt(0) || "U"}
                </span>
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-grow">
            <div className="flex justify-between items-start mb-1">
              <h3 className="font-semibold text-gray-800 dark:text-gray-100">
                {notification?.title}
                {notification.type && (
                  <span className="ml-2 text-xs font-normal text-gray-500 dark:text-gray-400">
                    ({notification.type})
                  </span>
                )}
              </h3>
              <div className="flex items-center text-xs text-gray-400 dark:text-gray-500 ml-2">
                <Clock className="h-3 w-3 mr-1" />
                {moment(notification?.createdAt).fromNow()}
              </div>
            </div>

            {notification.isEmail ? (
              <>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                  <span className="font-medium">From:</span>{" "}
                  {truncateText(
                    notification.data.from,
                    NOTIFICATIONS_CONFIG.TEXT_TRUNCATE_LENGTH
                  )}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                  <span className="font-medium">Subject:</span>{" "}
                  {truncateText(
                    notification.data.subject,
                    NOTIFICATIONS_CONFIG.SUBJECT_TRUNCATE_LENGTH
                  )}
                </p>
              </>
            ) : (
              notification?.message && (
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                  {notification?.message}
                </p>
              )
            )}

            <div className="flex items-center mt-1">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                {notification.isEmail
                  ? "Email"
                  : `by ${notification?.createdBy?.name || "Unknown user"}`}
              </span>
              <span className="text-xs text-gray-400 dark:text-gray-500 ml-4">
                {moment(notification?.createdAt).format(
                  "MMMM DD, YYYY, h:mm A"
                )}
              </span>
              {notification.isEmail && (
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                  Email
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
