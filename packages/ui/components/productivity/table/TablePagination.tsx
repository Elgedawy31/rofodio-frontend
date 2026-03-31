import React from "react";
import { Pagination } from "@heroui/react";

interface TablePaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function TablePagination({
  page,
  totalPages,
  onPageChange,
}: TablePaginationProps) {
  return (
    <div className="flex justify-end mt-4">
      <Pagination
        total={totalPages}
        page={page}
        onChange={onPageChange}
        showControls
      />
    </div>
  );
}
