import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataTable } from '@/shared/ui/DataTable';
import type { TableColumn, TableAction } from '@/shared/ui/DataTable';
import { Card, CardBody, CardHeader } from '@heroui/react';
import SearchComponent from '@/shared/ui/SearchComponent';
import DeleteModal from '@rofodio/ui/del-modal';
import { useDeleteWorkspace } from '../hooks';

interface Workspace {
  id: string;
  name: string;
  adminEmail: string;
  status: 'Active' | 'Suspended' | 'Inactive';
  createdDate: string;
  members: number;
}

interface WorkspacesTableProps {
  workspaces: Workspace[];
  isLoading?: boolean;
  searchTerm: string;
  onSearchChange: (searchTerm: string) => void;
  onFilterClick: () => void;
  isFilterActive: boolean;
}

export const WorkspacesTable: React.FC<WorkspacesTableProps> = ({
  workspaces,
  isLoading = false,
  searchTerm,
  onSearchChange,
  onFilterClick,
  isFilterActive,
}) => {
  const navigate = useNavigate();

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [workspaceToDelete, setWorkspaceToDelete] = useState<Workspace | null>(null);

  // Delete workspace hook
  const { mutate: deleteWorkspace, isPending } = useDeleteWorkspace();

  // Handle opening delete modal
  const handleDeleteClick = (workspace: Workspace) => {
    setWorkspaceToDelete(workspace);
    setIsDeleteModalOpen(true);
  };

  // Handle closing delete modal
  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setWorkspaceToDelete(null);
  };

  // Handle delete confirmation
  const handleDeleteConfirm = () => {
    if (workspaceToDelete) {
      deleteWorkspace(workspaceToDelete.id, {
        onSuccess: () => {
          handleCloseDeleteModal();
        },
      });
    }
  };

  // Define table columns
  const columns: TableColumn[] = [
    {
      key: 'name',
      label: 'Workspace Name',
      sortable: true,
      render: (item: Workspace) => <span className="text-sm font-medium">{item.name}</span>,
    },
    {
      key: 'adminEmail',
      label: 'Admin Email',
      sortable: true,
      render: (item: Workspace) => <span className="text-sm">{item.adminEmail}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (item: Workspace) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            item.status === 'Active'
              ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
              : item.status === 'Suspended'
                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                : 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
          }`}>
          {item.status}
        </span>
      ),
    },
    {
      key: 'createdDate',
      label: 'Created date',
      sortable: true,
      render: (item: Workspace) => <span className="text-sm">{item.createdDate}</span>,
    },
    {
      key: 'members',
      label: 'Members',
      sortable: true,
      render: (item: Workspace) => <span className="font-medium">{item.members}</span>,
    },
  ];

  // Define custom actions
  const actions: TableAction[] = [
    {
      key: 'view',
      label: 'View Details',
      onAction: item => navigate(`/workspaces/${item.id}`),
    },
    {
      key: 'delete',
      label: 'Delete',
      color: 'danger',
      onAction: item => handleDeleteClick(item),
    },
  ];

  return (
    <>
      <Card className="dark:bg-gray-800/50">
        <CardHeader className="flex justify-between items-center w-full ">
          <SearchComponent
            title="All Workspaces"
            searchTerm={searchTerm}
            setSearchTerm={onSearchChange}
            onFilterClick={onFilterClick}
            isFilterActive={isFilterActive}
          />
        </CardHeader>
        <CardBody>
          <DataTable
            selectable={false}
            data={workspaces}
            columns={columns}
            actions={actions}
            isLoading={isLoading}
            emptyContent="No workspaces found"
            totalItems={workspaces.length}
            pageSize={workspaces.length || 1}
            currentPage={1}
          />
        </CardBody>
      </Card>

      {/* Delete Modal */}
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        deleteHandler={handleDeleteConfirm}
        isPending={isPending}
        title="Workspace"
        deleteMessage={
          workspaceToDelete
            ? `Are you sure you want to delete the workspace "${workspaceToDelete.name}"? This action cannot be undone and will permanently remove all workspace data, including members and settings.`
            : 'Are you sure you want to delete this workspace?'
        }
      />
    </>
  );
};
