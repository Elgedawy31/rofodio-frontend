import React from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Pagination,
  Selection,
  SortDescriptor,
} from "@heroui/react";
import { TableProps } from "./types";
import { useMemo, useState } from "react";
import LoadingSpinner from "../../LoadingSpinner";

export function UniTable<T extends { id?: string | number }>({
  data,
  columns,
  isLoading = false,
  emptyContent,
  page = 1,
  totalPages = 1,
  onPageChange,
  rowsPerPage = 10,
  totalItems = 0,
  selectionMode = "none",
  onSelectionChange,
  defaultSortDescriptor,
  onSortChange,
}: TableProps<T>) {
  const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor | undefined>(
    defaultSortDescriptor
  );

  const sortedItems = useMemo(() => {
    if (!sortDescriptor?.column) return data;

    return [...data].sort((a, b) => {
      const first = a[sortDescriptor.column as keyof T];
      const second = b[sortDescriptor.column as keyof T];

      if (first == null || second == null) return 0;

      const cmp = first < second ? -1 : first > second ? 1 : 0;

      return sortDescriptor.direction === "descending" ? -cmp : cmp;
    });
  }, [data, sortDescriptor]);

  const handleSortChange = (descriptor: SortDescriptor) => {
    setSortDescriptor(descriptor);
    onSortChange?.(descriptor);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[200px]">
        <LoadingSpinner />
      </div>
    );
  }

  const startItem = (page - 1) * rowsPerPage + 1;
  const endItem = Math.min(page * rowsPerPage, totalItems);

  return (
    <div className="w-full">
      <Table
        aria-label="Generic table"
        selectionMode={selectionMode}
        onSelectionChange={onSelectionChange}
        sortDescriptor={sortDescriptor}
        onSortChange={handleSortChange}
        classNames={{
          wrapper: [
            "p-0",
            "border-none",
            "shadow-none",
            "bg-transparent",
            "text-gray-900 dark:text-gray-200"
          ],
          th: [
            "py-5",
            "bg-gray-100 dark:bg-gray-900",
            "text-gray-500",
            "border-b",
            "border-gray-200",
            "text-sm",
            "font-medium",
            "border-0",
            "text-gray-900 dark:text-gray-200"
          ],
          td: [
            "py-4",
            "!px-2",
            "text-sm",
            "text-gray-600",
            "rounded-none",
            "text-gray-900 dark:text-gray-200"
          ],
          tr: [

            "border-b",
            "border-gray-200",
            "dark:border-gray-700",
            "hover:bg-gray-50 dark:hover:bg-gray-900"
          ],
        }}
      >
        <TableHeader>
          {columns.map((column) => (
            <TableColumn

              key={column.key.toString()}
              allowsSorting={column.sortable}
              className="last:pr-0 "
            >
              {column.label}
            </TableColumn>
          ))}
        </TableHeader>
        <TableBody
          emptyContent={emptyContent || "No data available"}
          items={sortedItems}
        >
          {(item) => (
            <TableRow
              key={item.id?.toString() || Math.random().toString()}
            >
              {columns.map((column) => (
                <TableCell
                  key={`${item.id}-${column.key.toString()}`}
                  className="first:pl-0 last:pr-0"
                >
                  {column.render
                    ? column.render(item)
                    : (item[column.key as keyof T] as React.ReactNode)}
                </TableCell>
              ))}
            </TableRow>
          )}
        </TableBody>
      </Table>

      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-4">
          <span className="text-sm text-gray-500">
            Showing {startItem} to {endItem} of {totalItems} entries
          </span>
          <Pagination
            total={totalPages}
            page={page}
            onChange={onPageChange}
            classNames={{
              wrapper: "gap-1",
              item: "w-8 h-8 text-sm",
              cursor: "bg-primary-500 text-white font-medium",
            }}
          />
        </div>
      )}
    </div>
  );
}