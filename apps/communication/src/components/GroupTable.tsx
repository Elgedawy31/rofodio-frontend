import React, { useState, useEffect, useRef, MouseEvent, KeyboardEvent } from "react";
import { Edit2, MoreVertical, Trash2 } from "lucide-react";

interface GroupContact {
  id: string | number;
  // Add other contact properties as needed
}

interface GroupLabel {
  id?: string | number;
  name?: string;
}

interface Group {
  id: string | number;
  name: string;
  contacts?: GroupContact[];
  createdAt: string | number | Date;
  labels?: string[];
}

interface GroupTableProps {
  data?: Group[];
  onDelete?: (group: Group) => void;
  onEdit?: (group: Group) => void;
  currentPage?: number;
  itemsPerPage?: number;
}

function GroupTable({
  data = [] as Group[],
  onDelete,
  onEdit,
  currentPage = 1,
  itemsPerPage = 10,
}: GroupTableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | number | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleClickOutside(event: any) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    }

    // Using the correct type for the event listener
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, group: Group) => {
    if (e.key === "Escape") {
      setOpenMenuId(null);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpenMenuId(openMenuId === group.id ? null : group.id);
    }
  };

  // Type-safe check for data
  const safeData = data || [];
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="text-left border-b border-gray-200 dark:border-gray-700">
            <th className="pb-3 pl-4 font-medium text-gray-500 dark:text-gray-300 w-10">
              <input
                type="checkbox"
                className="rounded border-gray-300 dark:border-gray-600"
              />
            </th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-300 w-16">
              ID
            </th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-300">
              Group Name
            </th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-300 w-32">
              Members
            </th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-300 w-32">
              Date, Time
            </th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-300">
              Labels
            </th>
            <th className="pb-3 font-medium text-gray-500 dark:text-gray-300 w-16 text-right pr-4">
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {safeData.map((group) => (
            <tr
              key={group.id}
              className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50"
            >
              <td className="py-4 pl-4">
                <input
                  type="checkbox"
                  className="rounded border-gray-300 dark:border-gray-600"
                />
              </td>
              <td className="py-4 text-sm text-gray-600 dark:text-gray-300 dark:text-gray-300">
                {String(
                  (currentPage - 1) * itemsPerPage + safeData.indexOf(group) + 1
                ).padStart(3, "0")}
              </td>
              <td className="py-4">
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {group.name}
                </span>
              </td>
              <td className="py-4">
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {group.contacts?.length || 0}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-300">
                    members
                  </span>
                </div>
              </td>
              <td className="py-4">
                <div className="text-sm text-gray-900 dark:text-white">
                  {new Date(group.createdAt).toLocaleDateString()}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-300">
                  {new Date(group.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </td>
              <td className="py-4">
                <div className="flex flex-wrap gap-1">
                  {group.labels?.map((label) => (
                    <span
                      key={label}
                      className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </td>
              <td className="py-4 text-right pr-4">
                <div className="relative inline-block" ref={menuRef}>
                  <button
                    onClick={() =>
                      setOpenMenuId(openMenuId === group.id ? null : group.id)
                    }
                    onKeyDown={(e) => handleKeyDown(e, group)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                    aria-label="More options"
                    aria-expanded={openMenuId === group.id}
                    aria-haspopup="true"
                  >
                    <MoreVertical
                      size={20}
                      className="text-gray-500 dark:text-gray-300"
                    />
                  </button>
                  {openMenuId === group.id && (
                    <div
                      className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10"
                      role="menu"
                      aria-orientation="vertical"
                      aria-labelledby="options-menu"
                    >
                      <div className="py-1">
                        <button
                          onClick={() => onEdit?.(group)}
                          className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:bg-gray-100 dark:focus:bg-gray-700"
                          role="menuitem"
                        >
                          <Edit2 size={16} className="mr-2" />
                          Edit
                        </button>
                        <button
                          onClick={() => onDelete?.(group)}
                          className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:bg-gray-100 dark:focus:bg-gray-700"
                          role="menuitem"
                        >
                          <Trash2 size={16} className="mr-2" />
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default GroupTable;
