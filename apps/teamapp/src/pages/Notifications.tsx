import React from "react";
import { Bell } from "lucide-react";
import { useNotifications } from "../hooks/useNotifications";
import { NotificationList } from "../components/notifications/NotificationList";
import { NotificationPagination } from "../components/notifications/NotificationPagination";
import { NOTIFICATIONS_CONFIG } from "../constants/notifications";

const Notifications: React.FC = () => {
  const {
    combinedNotifications,
    totalCombinedCount,
    currentPage,
    totalPages,
    isLoading,
    handlePageChange,
    handleNotificationClick,
  } = useNotifications();

  return (
    <main className="grow dark:bg-gray-900 bg-[#FAFAFA]">
      <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
        {/* Page header */}
        <div className="sm:flex sm:justify-between sm:items-center mb-8">
          <div className="mb-4 sm:mb-0">
            <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold flex items-center">
              <Bell className="mr-2 h-6 w-6 text-primary-500" />
              Notifications
              {combinedNotifications?.length > 0 && (
                <span className="ml-3 bg-primary-100 text-primary-800 dark:bg-primary-900 dark:text-primary-200 text-xs font-medium px-2.5 py-0.5 rounded-full">
                  {totalCombinedCount}
                </span>
              )}
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Stay updated with all your important notifications
            </p>
          </div>
        </div>

        {/* Notifications List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm">
          <NotificationList
            notifications={combinedNotifications}
            onNotificationClick={handleNotificationClick}
            isLoading={isLoading}
          />
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-6 flex justify-center">
            <NotificationPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </div>
    </main>
  );
};

export default Notifications;
