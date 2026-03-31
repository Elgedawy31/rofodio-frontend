import { Selection, SortDescriptor as NextUISortDescriptor } from "@heroui/react";

export type SortDescriptor = NextUISortDescriptor;

export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  render?: (item: T) => React.ReactNode;
  sortable?: boolean;
}

export interface TableProps<T extends { id?: string | number }> {
  data: T[];
  columns: TableColumn<T>[];
  isLoading?: boolean;
  emptyContent?: React.ReactNode;
  page?: number;
  totalPages?: number;
  onPageChange?: (page: number) => void;
  rowsPerPage?: number;
  totalItems?: number;
  selectionMode?: "single" | "multiple" | "none";
  onSelectionChange?: (keys: Selection) => void;
  defaultSortDescriptor?: NextUISortDescriptor;
  onSortChange?: (descriptor: NextUISortDescriptor) => void;
}
