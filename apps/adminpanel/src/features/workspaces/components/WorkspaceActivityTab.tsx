import { useState } from 'react';
import { DataTable } from '@/shared/ui/DataTable';
import type { TableColumn, TableAction } from '@/shared/ui/DataTable';
import SearchComponent from '@/shared/ui/SearchComponent';

interface ActivityUser {
  id: string;
  name: string;
  email: string;
  status: 'Active' | 'Suspend' | 'Inactive' | 'Banned';
  lastLogin: string;
  department: string;
  avatar?: string;
}

const mockData: ActivityUser[] = [
  {
    id: '1',
    name: 'Rodger Struck',
    email: 'Rodger.Struck@devglobal.com',
    status: 'Active',
    lastLogin: 'May 28, 2025',
    department: 'Sales',
  },
  {
    id: '2',
    name: 'Kenneth Allen',
    email: 'Kenneth.Allen@devglobal.com',
    status: 'Suspend',
    lastLogin: 'May 28, 2025',
    department: 'Markting',
  },
  // ...add more mock rows as needed
];

export function WorkspaceActivityTab() {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  const columns: TableColumn[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'lastLogin', label: 'Last login', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
  ];

  const actions: TableAction[] = [
    {
      key: 'more',
      label: 'More',
      onAction: item => console.log('More actions for:', item.name),
    },
  ];

  const renderCell = (item: ActivityUser, columnKey: string) => {
    switch (columnKey) {
      case 'name':
        return (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
              <span className="text-xs font-medium text-blue-600 dark:text-blue-400">{item.name.charAt(0)}</span>
            </div>
            <span className="font-medium text-gray-900 dark:text-white">{item.name}</span>
          </div>
        );
      case 'email':
        return <span className="text-sm text-gray-700 dark:text-gray-300">{item.email}</span>;
      case 'status':
        return (
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              item.status === 'Active'
                ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                : item.status === 'Suspend'
                  ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                  : item.status === 'Inactive'
                    ? 'bg-gray-200 text-gray-700 dark:bg-gray-700/40 dark:text-gray-300'
                    : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
            }`}>
            {item.status}
          </span>
        );
      case 'lastLogin':
        return <span className="text-sm text-gray-700 dark:text-gray-300">{item.lastLogin}</span>;
      case 'department':
        return <span className="font-medium text-gray-900 dark:text-white">{item.department}</span>;
      default:
        return null;
    }
  };

  const filteredData = mockData.filter(
    user => user.name.toLowerCase().includes(searchTerm.toLowerCase()) || user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <SearchComponent title="Activity Log" searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
      </div>
      <DataTable
        data={filteredData}
        columns={columns}
        actions={actions}
        selectable={true}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        emptyContent="No activity logs found"
        pageSize={8}
        renderCell={renderCell}
      />
    </div>
  );
}
