import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import moment from "moment";
import { Link } from "react-router-dom";
import { Pagination } from "@heroui/react";
import { getAllNotifications } from "@rofodio/store/notification-slice";
import { AppDispatch, RootState } from "../store/Store";
import { notificationName } from "@rofodio/utils/notifications-utils";

const Notifications: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<number>(1);

  const dispatch = useDispatch<AppDispatch>();
  useEffect(() => {
    dispatch(getAllNotifications({ page: currentPage, limit: 10 }));
  }, [currentPage]);
  const { notifications, notificationsTotalPages } = useSelector(
    (state: RootState) => state.notifications
  );

  const handlePageChange = (page: number): void => {
    setCurrentPage(page);
  };

  return (
    <main className="grow dark:bg-gray-900 bg-[#FAFAFA]">
      <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
        {/* Page header */}
        <div className="sm:flex sm:justify-between sm:items-center mb-8">
          {/* Left: Title */}
          <div className="mb-4 sm:mb-0">
            <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
              DEV Global LLC. Notifications
            </h1>
          </div>
        </div>
        {/* All Notifications with Pagination */}
        <div>
          {notifications?.map((notification, index) => (
            <ul
              key={index}
              className="border-b border-gray-200 dark:border-gray-700/60 last:border-0"
            >
              <Link
                className="flex justify-between items-center py-2 px-4 hover:bg-gray-50 dark:hover:bg-gray-700/20"
                to="#0"
              >
                <div>
                  <p className="font-medium text-gray-800 dark:text-gray-100">
                    {notificationName(notification?.type)}
                  </p>
                  <span className="block text-xs font-medium text-gray-400 dark:text-gray-500">
                    {moment(notification?.createdAt).format(
                      "MMMM DD, YYYY, h:mm A"
                    )}
                  </span>
                </div>
              </Link>
            </ul>
          ))}
        </div>
        <div className="mt-5">
          <Pagination
            onChange={handlePageChange}
            total={notificationsTotalPages}
            initialPage={1}
            classNames={{
              cursor: "bg-primary-500 text-white hover:bg-primary-600",
            }}
          />
        </div>
      </div>
    </main>
  );
};

export default Notifications;
