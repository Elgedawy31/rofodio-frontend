import { useMemo, useState, useEffect } from 'react';
import * as React from 'react';
import { Chip, Avatar, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Pagination, Checkbox } from '@heroui/react';
import { MoreVertical, Edit, Trash2, UserCheck, UserX, Ban, ArrowUp, ArrowDown } from 'lucide-react';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
  align?: 'start' | 'center' | 'end';
  render?: (item: any) => any;
}

export interface TableAction {
  key: string;
  label: string | ((item: any) => string);
  icon?: any;
  color?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'danger';
  onAction: (item: any) => void;
  disabled?: (item: any) => boolean;
  disappear?: (item: any) => boolean;
}

export interface DataTableProps {
  data: any[];
  columns: TableColumn[];
  actions?: TableAction[];
  selectable?: boolean;
  selectedItems?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  onRowAction?: (key: string, item: any) => void;
  isLoading?: boolean;
  emptyContent?: string;
  // Pagination
  totalItems?: number;
  currentPage?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  className?: string;
  // Sorting
  initialSortField?: string;
  initialSortDirection?: 'asc' | 'desc';
  // Bulk actions
  handleDeleteAll?: (ids: string[]) => void;
  showCheckbox?: boolean;
  // Custom cell renderer
  renderCell?: (item: any, columnKey: string) => any;
}

const defaultActions: TableAction[] = [
  {
    key: 'details',
    label: 'Details',
    icon: <Edit className="w-4 h-4" />,
    onAction: () => {},
  },
  {
    key: 'permissions',
    label: 'Assign permissions',
    icon: <UserCheck className="w-4 h-4" />,
    onAction: () => {},
  },
  {
    key: 'suspend',
    label: 'Suspend',
    icon: <UserX className="w-4 h-4" />,
    color: 'warning',
    onAction: () => {},
  },
  {
    key: 'ban',
    label: 'Ban',
    icon: <Ban className="w-4 h-4" />,
    color: 'danger',
    onAction: () => {},
  },
  {
    key: 'delete',
    label: 'Delete',
    icon: <Trash2 className="w-4 h-4" />,
    color: 'danger',
    onAction: () => {},
  },
];

export const DataTable: React.FC<DataTableProps> = ({
  data,
  columns,
  actions = defaultActions,
  selectable = true,
  selectedItems: externalSelectedItems = [],
  onSelectionChange,
  // onRowAction,
  isLoading = false,
  emptyContent = 'No data available',
  totalItems,
  currentPage = 1,
  pageSize = 10,
  onPageChange,
  className = '',
  initialSortField = '',
  initialSortDirection = 'asc',
  handleDeleteAll,
  showCheckbox = true,
  renderCell,
}) => {
  const [sortField, setSortField] = useState<string>(initialSortField);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>(initialSortDirection);
  const [internalSelectedItems, setInternalSelectedItems] = useState<string[]>(externalSelectedItems);

  // Sync with external selected items when they change
  useEffect(() => {
    if (JSON.stringify(externalSelectedItems) !== JSON.stringify(internalSelectedItems)) {
      setInternalSelectedItems(externalSelectedItems);
    }
  }, [externalSelectedItems, internalSelectedItems]);

  const totalPages = useMemo(() => {
    if (totalItems) {
      return Math.ceil(totalItems / pageSize);
    }
    return Math.ceil(data.length / pageSize);
  }, [totalItems, data.length, pageSize]);

  const getSortedData = () => {
    if (!sortField) return data;

    return [...data].sort((a, b) => {
      const aValue = a[sortField];
      const bValue = b[sortField];

      // Convert to strings for comparison
      const aString = String(aValue).toLowerCase();
      const bString = String(bValue).toLowerCase();

      if (sortDirection === 'asc') {
        return aString.localeCompare(bString);
      } else {
        return bString.localeCompare(aString);
      }
    });
  };

  const paginatedData = useMemo(() => {
    const sortedData = getSortedData();
    if (totalItems) {
      // If totalItems is provided, assume data is already paginated from server
      return sortedData;
    }
    // Client-side pagination
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return sortedData.slice(start, end);
  }, [data, currentPage, pageSize, totalItems, sortField, sortDirection]);

  // Handle selection of all items
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    const newSelectedItems = isChecked ? paginatedData.map(item => item.id || item.email) : [];
    setInternalSelectedItems(newSelectedItems);
    onSelectionChange?.(newSelectedItems);
  };

  // Handle selection of a single item
  const handleSelectItem = (id: string, isChecked: boolean) => {
    let newSelectedItems: string[];

    if (isChecked) {
      newSelectedItems = [...internalSelectedItems, id];
    } else {
      newSelectedItems = internalSelectedItems.filter(itemId => itemId !== id);
    }

    setInternalSelectedItems(newSelectedItems);
    onSelectionChange?.(newSelectedItems);
  };

  // Check if all items are selected
  const areAllSelected = paginatedData.length > 0 && paginatedData.length === internalSelectedItems.length;

  // Check if some items are selected (for indeterminate state)
  const areSomeSelected = internalSelectedItems.length > 0 && internalSelectedItems.length < paginatedData.length;

  const handleSort = (field: string) => {
    const column = columns.find(col => col.key === field);
    if (!column?.sortable) return;

    if (sortField === field) {
      // Toggle sort direction if clicking the same field
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new sort field and default to ascending
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const renderSortIcon = (field: string) => {
    if (sortField !== field) return null;

    return sortDirection === 'asc' ? <ArrowUp className="h-4 w-4 ml-1" /> : <ArrowDown className="h-4 w-4 ml-1" />;
  };

  const defaultRenderCell = (item: any, columnKey: string) => {
    const cellValue = item[columnKey];

    switch (columnKey) {
      case 'name':
        return (
          <div className="flex items-center gap-3">
            <Avatar src={item.avatar} name={cellValue} size="sm" className="flex-shrink-0" />
            <span className="font-medium text-body">{cellValue}</span>
          </div>
        );
      case 'status': {
        const statusColorMap: Record<string, any> = {
          active: 'success',
          inactive: 'default',
          suspended: 'warning',
          banned: 'danger',
        };
        return (
          <Chip color={statusColorMap[cellValue?.toLowerCase()] || 'default'} variant="flat" size="sm">
            {cellValue}
          </Chip>
        );
      }
      case 'role': {
        const roleColorMap: Record<string, any> = {
          'super admin': 'primary',
          admin: 'secondary',
          moderator: 'default',
          user: 'default',
        };
        return (
          <Chip color={roleColorMap[cellValue?.toLowerCase()] || 'default'} variant="flat" size="sm">
            {cellValue}
          </Chip>
        );
      }
      default:
        return <span className="text-sm text-gray-500 dark:text-gray-400">{cellValue}</span>;
    }
  };

  const getCellContent = (item: any, column: TableColumn) => {
    // If a custom renderCell function is provided, use it first
    if (renderCell) {
      return renderCell(item, column.key);
    }

    // If column has a custom render function, use it
    if (column.render) {
      return column.render(item);
    }

    // Otherwise use default rendering
    return defaultRenderCell(item, column.key);
  };

  if (isLoading) {
    return (
      <div className={`space-y-4 ${className}`}>
        <div className="w-full overflow-x-auto rounded-lg">
          <div className="min-h-[400px] flex items-center justify-center">
            <div className="text-gray-500">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="w-full overflow-x-auto rounded-lg">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              {showCheckbox && selectable && (
                <th className="py-3 px-4 text-left w-10">
                  <div className="flex items-center">
                    <Checkbox
                      isSelected={areAllSelected}
                      isIndeterminate={areSomeSelected}
                      color="default"
                      onValueChange={isChecked => {
                        const e = {
                          target: { checked: isChecked },
                        } as React.ChangeEvent<HTMLInputElement>;
                        handleSelectAll(e);
                      }}
                      size="sm"
                    />
                  </div>
                </th>
              )}
              {columns.map(column => (
                <th key={column.key} className="py-3 px-4 text-left">
                  {column.sortable ? (
                    <div
                      onClick={() => handleSort(column.key)}
                      className="flex items-center text-sm font-medium text-body cursor-pointer hover:text-gray-900 dark:hover:text-gray-100">
                      <span>{column.label}</span>
                      {renderSortIcon(column.key)}
                    </div>
                  ) : (
                    <span className="text-sm font-medium text-body relative ">{column.label}</span>
                  )}
                </th>
              ))}
              {actions.length > 0 && (
                <th className="py-3 px-4 text-right">
                  <span className="text-sm font-medium text-body relative ">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (showCheckbox && selectable ? 1 : 0) + (actions.length > 0 ? 1 : 0)}
                  className="py-8 text-center text-gray-500">
                  {emptyContent}
                </td>
              </tr>
            ) : (
              paginatedData.map(item => {
                const itemId = item.id || item.email || Math.random().toString();
                return (
                  <tr
                    key={itemId}
                    className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150">
                    {showCheckbox && selectable && (
                      <td className="py-3 px-4 w-10">
                        <div className="flex items-center">
                          <Checkbox
                            isSelected={internalSelectedItems.includes(itemId)}
                            onValueChange={isChecked => handleSelectItem(itemId, isChecked)}
                            size="sm"
                            color="default"
                          />
                        </div>
                      </td>
                    )}
                    {columns.map(column => (
                      <td key={column.key} className="py-3 px-4">
                        {getCellContent(item, column)}
                      </td>
                    ))}
                    {actions.length > 0 && (
                      <td className="py-3 px-4 text-right">
                        <Dropdown>
                          <DropdownTrigger>
                            <div className="text-gray-400 hover:text-gray-500 cursor-pointer p-1 focus:outline-none rounded-full ">
                              <MoreVertical className="h-5 w-5 ml-auto" />
                            </div>
                          </DropdownTrigger>
                          <DropdownMenu className="min-w-[50px] p-1 rounded-md shadow-md">
                            {actions
                              .filter(action => !action.disappear?.(item))
                              .map(action => (
                                <DropdownItem
                                  key={action.key}
                                  color={action.color}
                                  startContent={action.icon}
                                  onClick={() => action.onAction(item)}
                                  isDisabled={action.disabled?.(item)}
                                  className="dark:text-gray-200">
                                  {typeof action.label === 'function' ? action.label(item) : action.label}
                                </DropdownItem>
                              ))}
                          </DropdownMenu>
                        </Dropdown>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Selected items actions */}
      {internalSelectedItems.length > 0 && handleDeleteAll && (
        <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            {internalSelectedItems.length} {internalSelectedItems.length === 1 ? 'item' : 'items'} selected
          </div>
          <button
            className="flex items-center px-3 py-1.5 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
            onClick={() => {
              handleDeleteAll(internalSelectedItems);
            }}>
            <Trash2 className="h-4 w-4 mr-1" />
            <span>Delete</span>
          </button>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Showing {Math.min((currentPage - 1) * pageSize + 1, totalItems || data.length)} to{' '}
            {Math.min(currentPage * pageSize, totalItems || data.length)} of {totalItems || data.length} results
          </p>
          <Pagination total={totalPages} page={currentPage} onChange={onPageChange} showControls showShadow color="primary" />
        </div>
      )}
    </div>
  );
};
