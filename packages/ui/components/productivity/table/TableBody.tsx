import React from "react";
import { TableCell, TableRow, TableBody as NextUITableBody } from "@heroui/react";
import { TableColumn } from "./types";

interface TableBodyProps<T> {
  data: T[];
  columns: TableColumn<T>[];
}

export function TableBody<T>({ data, columns }: TableBodyProps<T>) {
  return (
    <NextUITableBody>
      {data.map((item, index) => (
        <TableRow key={index}>
          {columns.map((column) => (
            <TableCell key={`${index}-${column.key.toString()}`}>
              {column.render
                ? column.render(item)
                : (item[column.key as keyof T] as React.ReactNode)}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </NextUITableBody>
  );
}
