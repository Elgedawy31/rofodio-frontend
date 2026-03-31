import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SystemNumbersActions from "./SystemNumbersActions";
// import PhoneNumbersActions from "./PhoneNumbersActions";
// import ContactsActions from "./ContactsActions";

interface TableColumn {
  key: string;
  label: string;
  render?: (item: any) => React.ReactNode;
}

interface TableProps {
  data?: any[];
  columns?: TableColumn[];
  showCheckbox?: boolean;
  showActions?: boolean;
  type?:
  | "contact"
  | "group"
  | "user"
  | "call"
  | "admin"
  | "systemNumbers"
  | string;
  selectedItems?: string[];
  onSelect?: (selectedIds: string[]) => void;
  pagination?: any;
}

function Table({
  data = [],
  columns = [],
  showCheckbox,
  showActions,
  type,
  selectedItems = [],
  onSelect,
  pagination
}: TableProps) {
  const [selectAll, setSelectAll] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setSelectAll(selectedItems.length === data.length && data.length > 0);
  }, [selectedItems, data]);

  const handleSelectItem = (
    itemId: string | null,
    isHeaderCheckbox = false
  ) => {
    if (!onSelect) return;

    if (isHeaderCheckbox) {
      if (selectAll) {
        onSelect([]);
      } else {
        const allIds = data.map((item) => item.id).filter(Boolean) as string[];
        onSelect(allIds);
      }
    } else if (itemId) {
      const isCurrentlySelected = selectedItems.includes(itemId);
      if (isCurrentlySelected) {
        onSelect(selectedItems.filter((id: any) => id !== itemId));
      } else {
        onSelect([...selectedItems, itemId]);
      }
    }
  };

  //Table Row Navigation
  const handleRowClick = (item: any) => {
    if (!type) return;

    let path;
    switch (type) {
      case "contact":
        path = `/communication/contacts/${item.id}`;
        break;
      case "group":
        path = `/communication/group-details/${item.id}`;
        break;
      case "user":
        path = `/communication/users/${item.id}`;
        break;
      case "call":
        path = `/communication/calls/${item.id}`;
        break;
      case "admin":
        path = `/communication/admins/${item.id}`;
        break;
      default:
        return; // Don't navigate for other types
    }
    if (type === "call") {
      navigate(path, { state: { data: item } });
    } else {
      navigate(path);
    }
  };

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-lg">
        <div className="overflow-x-auto overflow-y-hidden custom-scrollbar pb-10">
          <table className="w-full min-w-full">
            <thead>
              <tr>
                {showCheckbox && (
                  <th className="w-4 p-4">
                    <div className="flex items-center justify-center">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 dark:border-gray-600 cursor-pointer"
                        checked={selectAll}
                        onChange={() => handleSelectItem(null, true)}
                      />
                    </div>
                  </th>
                )}
                {columns.map((column: any) => (
                  <th
                    key={column.key}
                    className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400"
                  >
                    <div className="flex items-center gap-2 text-sm">
                      {column.label}
                    </div>
                  </th>
                ))}
                {showActions && (
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400">
                    Action
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {data?.map((item: any, index: any) => (
                <tr
                  key={item.id || index}
                  className={`border-b border-gray-200 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${type === "systemNumbers" && item.isWorkspaceDefault
                    ? "bg-blue-50 dark:bg-blue-900/20"
                    : ""
                    }`}
                  onClick={() => handleRowClick(item)}
                >
                  {showCheckbox && (
                    <td
                      className="w-4 p-4 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectItem(item.id, false);
                      }}
                    >
                      <div className="flex items-center justify-center">
                        <input
                          type="checkbox"
                          className="rounded border-gray-300 dark:border-gray-600 cursor-pointer"
                          checked={selectedItems.includes(item.id)}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleSelectItem(item.id, false);
                          }}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    </td>
                  )}
                  {columns.map((column: any) => (
                    <td
                      key={column.key}
                      className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300"
                    >
                      <div className="flex items-center gap-2">
                        {column.render ? column.render(item) : item[column.key]}
                        {type === "systemNumbers" &&
                          item.isWorkspaceDefault &&
                          column.key === "phoneNumber" && (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                              Default
                            </span>
                          )}
                      </div>
                    </td>
                  ))}
                  {showActions && (
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <>
                          {/* {type === "availableNumbers" && (
                            <PhoneNumbersActions
                              selectedNumber={item?.phoneNumber}
                            />
                          )} */}
                          {type === "systemNumbers" && (
                            <SystemNumbersActions
                              selectedNumber={item?.phoneNumber}
                              isAssigned={item?.isAssigned}
                              assigneUserId={item?.assignedTo?.id}
                              isWorkspaceDefault={item?.isWorkspaceDefault}
                              pagination={pagination}
                            />
                          )}
                        </>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {data?.length < 1 ? (
            <div className="mx-auto text-xs dark:text-gray-100 w-fit m-4">
              No items found
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}

export default Table;
