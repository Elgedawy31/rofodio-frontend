import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import PhoneNumbersActions from "./PhoneNumbersActions";
import ContactsActions from "./ContactsActions";
import SystemNumbersActions from "../partials/systemNumbers/SystemNumbersActions";

interface ColumnType {
  key: string;
  label: string | React.ReactNode;
  render?: (item: any) => React.ReactNode;
}

interface TableItem {
  id: string | number;
  [key: string]: any;
}

interface TableProps {
  data?: TableItem[];
  columns?: ColumnType[];
  showCheckbox?: boolean;
  showActions?: boolean;
  type?: 'contact' | 'group' | 'user' | 'call' | 'admin' | 'availableNumbers' | 'systemNumbers' | 'voicemail';
  selectedItems?: string[];
  onSelect?: (selectedIds: string[]) => void;
  onSelectionChange?: (selectedIds: string[]) => void;
  pagination?: any;
  footer?: React.ReactNode; // <-- Added for table footer
}

function Table({
  data = [],
  columns = [],
  showCheckbox,
  showActions,
  type,
  selectedItems = [],
  onSelect,
  pagination,
  footer // <-- Added for table footer
}: TableProps) {
  const [selectAll, setSelectAll] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setSelectAll(selectedItems.length === data.length && data.length > 0);
  }, [selectedItems, data]);

  const handleSelectAll = () => {
    if (!onSelect) return;

    if (selectAll) {
      onSelect([]);
    } else {
      const allIds = data.map((item) => String(item.id));
      onSelect(allIds);
    }
  };

  const handleSelectItem = (itemId: string | number) => {
    if (!onSelect) return;

    const stringId = String(itemId);
    const isCurrentlySelected = selectedItems.includes(stringId);

    if (isCurrentlySelected) {
      onSelect(selectedItems.filter((id) => id !== stringId));
    } else {
      onSelect([...selectedItems, stringId]);
    }
  };

  //Table Row Navigation
  const handleRowClick = (item: TableItem) => {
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
      case "voicemail":
        path = `/communication/voice-mail/${item.id}`;
        break;
      default:
        return; // Don't navigate for unsupported types
    }
    if (type === "call" || type === "voicemail") {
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
                        onChange={handleSelectAll}
                      />
                    </div>
                  </th>
                )}
                {columns.map((column) => (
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
              {data?.map((item, index) => (
                <tr
                  key={item.id || index}
                  className="border-b border-gray-200 dark:border-gray-700 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                  onClick={() => handleRowClick(item)}
                >
                  {showCheckbox && (
                    <td
                      className="w-4 p-4 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectItem(item.id);
                      }}
                    >
                      <div className="flex items-center justify-center">
                        <input
                          type="checkbox"
                          className="rounded border-gray-300 dark:border-gray-600 cursor-pointer"
                          checked={selectedItems.includes(String(item.id))}
                          onChange={(e) => {
                            e.stopPropagation();
                            handleSelectItem(item.id);
                          }}
                          onClick={(e) => e.stopPropagation()}
                        />
                      </div>
                    </td>
                  )}
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300"
                    >
                      {column.render ? column.render(item) : item[column.key]}
                    </td>
                  ))}
                  {showActions && (
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <>
                          {(type === "contact" || type === "group") && (
                            <ContactsActions
                              type={type}
                              selectedItemId={item?.id}
                              index={index}
                              item={item}
                              selectedItems={selectedItems}
                              onSelect={onSelect}
                              pagination={pagination}
                            />
                          )}
                          {type === "availableNumbers" && (
                            <PhoneNumbersActions
                              selectedNumber={item?.phoneNumber}
                            />
                          )}
                          {type === "systemNumbers" && (
                            <SystemNumbersActions
                              selectedNumber={item?.phoneNumber}
                              isAssigned={item?.isAssigned}
                              assigneUserId={item?.assignedTo?.id}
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
            {footer && (
              <tfoot>
                {footer}
              </tfoot>
            )}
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
