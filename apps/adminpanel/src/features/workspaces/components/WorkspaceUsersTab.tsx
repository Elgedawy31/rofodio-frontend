import React, { useState } from 'react';
import { DataTable } from '@/shared/ui/DataTable';
import type { TableColumn, TableAction } from '@/shared/ui/DataTable';
import type { WorkspaceMember } from '../types/workspace';

interface WorkspaceUsersTabProps {
  users: WorkspaceMember[];
}

export const WorkspaceUsersTab: React.FC<WorkspaceUsersTabProps> = ({ users }) => {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  // const [searchTerm, setSearchTerm] = useState('');
  const searchTerm = '';
  // Table columns for users
  const columns: TableColumn[] = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      render: (item: WorkspaceMember) => (
        <div className="flex items-center gap-3">
          {item.avatarUrl ? (
            <img
              src={item.avatarUrl}
              alt={item.fullName}
              className="w-8 h-8 rounded-full object-cover"
              onError={e => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
                target.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : null}
          <div
            className={`w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center ${item.avatarUrl ? 'hidden' : ''}`}>
            <span className="text-xs font-semibold text-white">
              {item.name?.first?.charAt(0)?.toUpperCase() || item.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-medium text-gray-900 dark:text-white">
              {item.fullName || `${item.name?.first || ''} ${item.name?.last || ''}`.trim()}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">ID: {item.id || item._id}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
      render: (item: WorkspaceMember) => (
        <div className="flex flex-col">
          <span className="text-sm text-gray-900 dark:text-white font-medium">{item.email}</span>
          <span className="text-xs text-gray-500 dark:text-gray-400">Workspace: {item.workspace}</span>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (item: WorkspaceMember) => (
        <div className="flex flex-col gap-1">
          <span
            className={`inline-flex px-2 py-1 rounded-full text-xs font-medium w-fit ${
              item.isWorkspaceAdmin
                ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400'
                : 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
            }`}>
            {item.isWorkspaceAdmin ? 'Admin' : 'Member'}
          </span>
          {item.role && <span className="text-xs text-gray-600 dark:text-gray-400">Role: {item.role}</span>}
        </div>
      ),
    },
    {
      key: 'permissions',
      label: 'Permissions',
      sortable: false,
      render: (item: WorkspaceMember) => (
        <div className="flex flex-col gap-1">
          <span className={`text-xs px-2 py-1 rounded   w-fit`}>{item.isWorkspaceAdmin ? 'Full Access' : 'Limited Access'}</span>
        </div>
      ),
    },
  ];

  // Default actions (will be overridden by DataTable for each row)
  const actions: TableAction[] = [];

  // Enhanced filter function for users based on search term
  const filteredUsers = users.filter(user => {
    const searchLower = searchTerm.toLowerCase();
    return (
      user.fullName?.toLowerCase().includes(searchLower) ||
      user.email?.toLowerCase().includes(searchLower) ||
      user.name?.first?.toLowerCase().includes(searchLower) ||
      user.name?.last?.toLowerCase().includes(searchLower) ||
      user.role?.toLowerCase().includes(searchLower) ||
      (user.id || user._id)?.toLowerCase().includes(searchLower)
    );
  });

  return (
    <div className="space-y-6">
      {/* <SearchComponent title="Assigned users" searchTerm={searchTerm} setSearchTerm={setSearchTerm} /> */}

      <DataTable
        data={filteredUsers}
        columns={columns}
        actions={actions}
        selectable={false}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        emptyContent="No users found"
        pageSize={10}
        handleDeleteAll={ids => {
          console.log('Delete users:', ids);
          // Add your delete logic here
        }}
      />
    </div>
  );
};
