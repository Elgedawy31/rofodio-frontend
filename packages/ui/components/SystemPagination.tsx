import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface SystemPaginationProps {
  currentPage?: number;
  itemsPerPage?: number;
  setPageIndex: (page: number) => void;
  setPageSize: (size: number) => void;
  totalItems?: number;
  totalPages?: number;
}

const SystemPagination: React.FC<SystemPaginationProps> = ({
  currentPage = 1,
  itemsPerPage = 10,
  setPageIndex,
  setPageSize,
  totalItems = 0,
  totalPages = 1,
}) => {
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const handlePageChange = (page: number): void => {
    if (page >= 1 && page <= totalPages) {
      setPageIndex(page);
    }
  };

  const handlePageSizeChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ): void => {
    const newSize = Number(e.target.value);
    setPageSize(newSize);
    // Always reset to page 1 when changing page size
    setPageIndex(1);
  };

  // Generate page numbers to display
  const getPageNumbers = (): (number | string)[] => {
    const delta = 2; // Number of pages to show on each side of current page
    const range: number[] = [];
    const rangeWithDots: (number | string)[] = [];

    // Always show first page
    range.push(1);

    for (let i = currentPage - delta; i <= currentPage + delta; i++) {
      if (i > 1 && i < totalPages) {
        range.push(i);
      }
    }

    // Always show last page
    if (totalPages > 1) {
      range.push(totalPages);
    }

    // Add dots where needed
    let l: number | undefined;
    for (const i of range) {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1);
        } else if (i - l !== 1) {
          rangeWithDots.push("...");
        }
      }
      rangeWithDots.push(i);
      l = i;
    }

    return rangeWithDots;
  };

  return (
    <div className="flex flex-col lg:flex-row items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-gray-800">
      {/* Results text */}
      <div className="text-sm text-gray-700 dark:text-gray-300">
        Results: {startItem} - {endItem} of {totalItems}
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-3">
        {/* Page navigation */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="w-10 h-10 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {getPageNumbers().map((page, index) => (
            <button
              key={index}
              onClick={() => typeof page === "number" && handlePageChange(page)}
              disabled={page === "..."}
              className={`w-10 h-10 flex items-center justify-center text-sm rounded-xl border ${currentPage === page
                  ? "bg-primary-500 text-white border-primary-500"
                  : page === "..."
                    ? "text-gray-400 cursor-default border-gray-200 dark:border-gray-600"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 border-gray-200 dark:border-gray-600"
                }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="w-10 h-10 flex items-center justify-center text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Items per page selector */}
        <div className="relative">
          <select
            className="w-20 h-10 pl-3 pr-7 text-sm appearance-none bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl border border-gray-200 dark:border-gray-600 focus:outline-none cursor-pointer"
            value={String(itemsPerPage)}
            onChange={handlePageSizeChange}
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
            <svg
              className="w-4 h-4 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemPagination;
