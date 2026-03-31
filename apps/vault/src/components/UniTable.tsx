import { useState, useEffect } from 'react';
import { MoreVertical, ArrowUp, ArrowDown, Trash2 } from 'lucide-react';
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Checkbox } from '@heroui/react';
import FolderIcon from './FolderIcon';
import { mapFileImg } from '@/utils/General';
// Import file icons
// import pdfIcon from '../assets/pdf.svg';
// import folderIcon from '../assets/blue-folder.svg';

// Export the FileItem interface for use in other components
export interface FileItem {
  id: string;
  name: string;
  type: 'folder' | 'pdf' | 'word' | 'excel' | 'ppt' | 'image' | 'video' | 'audio' | 'sheet';
  size: string;
  owner: {
    name: {
      first: string;
      last: string;
    };
    initial: string;
  };
  location: string;
  lastModified: string;
  img?: string | null;
  color?: string;
}

interface UniTableProps {
  files?: FileItem[];
  selectedItems?: string[];
  onSelectionChange?: (selectedIds: string[]) => void;
  initialSortField?: keyof FileItem | '';
  initialSortDirection?: 'asc' | 'desc';
  handleDeleteAll?: (ids: string[]) => void;
  showCheckbox?: boolean;
  columns?: Array<'name' | 'size' | 'owner' | 'location' | 'lastModified'>;
}

function UniTable({
  files = [],
  selectedItems: externalSelectedItems = [],
  onSelectionChange,
  initialSortField = '',
  initialSortDirection = 'asc',
  handleDeleteAll,
  showCheckbox = true,
  columns = ['name', 'size', 'owner', 'location', 'lastModified'],
}: UniTableProps) {
  const [sortField, setSortField] = useState<keyof FileItem | ''>(initialSortField);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>(initialSortDirection);
  const [internalSelectedItems, setInternalSelectedItems] =
    useState<string[]>(externalSelectedItems);

  // Sync with external selected items when they change
  useEffect(() => {
    // Only update if the arrays are actually different in content
    if (JSON.stringify(externalSelectedItems) !== JSON.stringify(internalSelectedItems)) {
      setInternalSelectedItems(externalSelectedItems);
    }
  }, [externalSelectedItems, internalSelectedItems]);

  // Handle selection of all items
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    const newSelectedItems = isChecked ? files.map(file => file.id) : [];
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
  const areAllSelected = files.length > 0 && files.length === internalSelectedItems.length;

  // Check if some items are selected (for indeterminate state)
  const areSomeSelected =
    internalSelectedItems.length > 0 && internalSelectedItems.length < files.length;

  const handleSort = (field: keyof FileItem) => {
    if (sortField === field) {
      // Toggle sort direction if clicking the same field
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      // Set new sort field and default to ascending
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortedFiles = () => {
    if (!sortField) return files;

    return [...files].sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];

      // Handle nested properties for owner
      if (sortField === 'owner') {
        aValue = `${a.owner.name.first} ${a.owner.name.last}`;
        bValue = `${b.owner.name.first} ${b.owner.name.last}`;
      }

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

  const renderSortIcon = (field: keyof FileItem) => {
    if (sortField !== field) return null;

    return sortDirection === 'asc' ? (
      <ArrowUp className="h-4 w-4 ml-1" />
    ) : (
      <ArrowDown className="h-4 w-4 ml-1" />
    );
  };

  return (
    <div className="w-full overflow-x-auto rounded-lg">
      <table className="w-full border-collapse ">
        <thead className="">
          <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            {showCheckbox && (
              <th className="py-3 px-4 text-left w-10">
                <div className="flex items-center">
                  <Checkbox
                    isSelected={areAllSelected}
                    isIndeterminate={areSomeSelected}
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
            {columns.includes('name') && (
              <th className="py-3 px-4 text-left">
                <div className="flex items-center">
                  <button
                    onClick={() => handleSort('name')}
                    className="flex items-center text-sm font-medium text-body dark:text-gray-300 "
                  >
                    <span>Name</span>
                    {renderSortIcon('name')}
                  </button>
                </div>
              </th>
            )}
            {columns.includes('size') && (
              <th className="py-3 px-4 text-left">
                <button
                  onClick={() => handleSort('size')}
                  className="flex items-center text-sm font-medium text-body dark:text-gray-300"
                >
                  <span>Size</span>
                  {renderSortIcon('size')}
                </button>
              </th>
            )}
            {columns.includes('owner') && (
              <th className="py-3 px-4 text-left">
                <button
                  onClick={() => handleSort('owner')}
                  className="flex items-center text-sm font-medium text-body dark:text-gray-300"
                >
                  <span>Owner</span>
                  {renderSortIcon('owner')}
                </button>
              </th>
            )}
            {columns.includes('location') && (
              <th className="py-3 px-4 text-left">
                <button
                  onClick={() => handleSort('location')}
                  className="flex items-center text-sm font-medium text-body dark:text-gray-300"
                >
                  <span>Location</span>
                  {renderSortIcon('location')}
                </button>
              </th>
            )}
            {columns.includes('lastModified') && (
              <th className="py-3 px-4 text-left">
                <button
                  onClick={() => handleSort('lastModified')}
                  className="flex items-center text-sm font-medium text-body dark:text-gray-300"
                >
                  <span>Last Modified</span>
                  {renderSortIcon('lastModified')}
                </button>
              </th>
            )}
            <th className="py-3 px-4 text-right"></th>
          </tr>
        </thead>
        <tbody>
          {getSortedFiles().map(file => (
            <tr
              key={file.id}
              className={`border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150 `}
            >
              {showCheckbox && (
                <td className="py-3 px-4 w-10">
                  <div className="flex items-center">
                    <Checkbox
                      isSelected={internalSelectedItems.includes(file.id)}
                      onValueChange={isChecked => handleSelectItem(file.id, isChecked)}
                      size="sm"
                    />
                  </div>
                </td>
              )}
              {columns.includes('name') && (
                <td className="py-3 px-4">
                  <div className="flex items-center">
                    <div className="flex items-center">
                      <div className="mr-2">
                        {file.type === 'folder' ? (
                          <FolderIcon color={file?.color || ''} width={24} height={24} />
                        ) : (
                          <img
                            src={mapFileImg(file?.type, 'list')}
                            alt={file.type}
                            className="h-6 w-6"
                          />
                        )}
                      </div>
                      <span className="text-sm font-medium text-body dark:text-gray-300">{file.name}</span>
                    </div>
                  </div>
                </td>
              )}
              {columns.includes('size') && (
                <td className="py-3 px-4 text-sm text-gray-500 dark:text-gray-400">{file.size}</td>
              )}
              {columns.includes('owner') && (
                <td className="py-3 px-4">
                  <div className="flex items-center">
                    <div className="h-8 w-8 bg-primary-500 text-white text-xs rounded-full flex items-center justify-center">
                      <span>{`${file.owner.name.first[0]}${file.owner.name.last[0]}`}</span>
                    </div>
                    <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">
                      {file.owner.name.first} {file.owner.name.last}
                    </span>
                  </div>
                </td>
              )}
              {columns.includes('location') && (
                <td className="py-3 px-4">
                  <div className="flex items-center">
                    <svg
                      className="h-5 w-5 mr-1 text-gray-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M3 5C3 3.89543 3.89543 3 5 3H19C20.1046 3 21 3.89543 21 5V19C21 20.1046 20.1046 21 19 21H5C3.89543 21 3 20.1046 3 19V5Z"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        d="M3 9H21"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {file.location}
                    </span>
                  </div>
                </td>
              )}
              {columns.includes('lastModified') && (
                <td className="py-3 px-4 text-sm text-gray-500 dark:text-gray-400">
                  {file.lastModified}
                </td>
              )}
              <td className="py-3 px-4 text-right">
                <Dropdown>
                  <DropdownTrigger>
                    <button className="text-gray-400 hover:text-gray-500 focus:outline-none p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                      <MoreVertical className="h-5 w-5" />
                    </button>
                  </DropdownTrigger>
                  <DropdownMenu className="min-w-[50px] p-1 rounded-md shadow-md">
                    <DropdownItem key="details">Details</DropdownItem>
                    <DropdownItem key="update">Update</DropdownItem>
                    <DropdownItem key="delete" color="danger" className="text-danger">
                      Delete
                    </DropdownItem>
                  </DropdownMenu>
                </Dropdown>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {internalSelectedItems.length > 0 && (
        <div className="mt-4 flex items-center justify-between  p-3 rounded-lg">
          <div className="text-sm text-gray-700 dark:text-gray-300">
            {internalSelectedItems.length} {internalSelectedItems.length === 1 ? 'item' : 'items'}{' '}
            selected
          </div>
          <button
            className="flex items-center px-3 py-1.5 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
            onClick={() => {
              handleDeleteAll?.(internalSelectedItems);
            }}
          >
            <Trash2 className="h-4 w-4 mr-1" />
            <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default UniTable;
