import React from "react";
import { TableColumn, TableHeader as NextUITableHeader } from "@heroui/react";
import { TableColumn as TableColumnType } from "./types";

interface TableHeaderProps<T> {
  columns: TableColumnType<T>[];
}

export function TableHeader<T>({ columns }: TableHeaderProps<T>) {
  return (
    <NextUITableHeader>
      {columns.map((column) => (
        <TableColumn key={column.key.toString()}>{column.label}</TableColumn>
      ))}
    </NextUITableHeader>
  );
}
