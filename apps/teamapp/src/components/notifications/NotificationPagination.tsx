import React from "react";
import { Pagination } from "@heroui/react";

interface NotificationPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const NotificationPagination: React.FC<NotificationPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  return (
    <Pagination
      onChange={onPageChange}
      total={totalPages}
      initialPage={currentPage}
      classNames={{
        cursor: "bg-primary-500 text-white hover:bg-primary-600",
        item: "border border-gray-200 dark:border-gray-700",
        wrapper: "gap-2",
      }}
    />
  );
};
