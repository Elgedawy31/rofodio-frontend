import { useState } from 'react';
import { CardBody, useDisclosure } from '@heroui/react';
import { useNavigate } from 'react-router-dom';
import { DataTable } from '@/shared/ui/DataTable';
import type { TableColumn, TableAction } from '@/shared/ui/DataTable';
import { Card } from '@heroui/react';
import showToast from '@rofodio/utils/show-toast';
import type { ModeratorInfo } from '../types/user';
import DeleteModal from '@rofodio/ui/del-modal';
import { useChangeStatus, useDeleteUser } from '../hooks';

interface UsersTableProps {
  users: ModeratorInfo[];
  currentUser?: ModeratorInfo | null;
  isLoading?: boolean;
  totalItems?: number;
  currentPage?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
}

export const UsersTable = ({ users, currentUser, isLoading, totalItems, pageSize, currentPage, onPageChange }: UsersTableProps) => {
  const navigate = useNavigate();
  const { isOpen: isOpenDelete, onOpen: onOpenDelete, onOpenChange: onDeleteChange, onClose: onDeleteClose } = useDisclosure();
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [selectedItem, setSelectedItem] = useState<ModeratorInfo | null>(null);

  const { mutateAsync: deleteUser, isPending: isPendingDelete } = useDeleteUser();
  const { mutateAsync: changeStatus } = useChangeStatus();

  // Transform users data to flatten the name structure for DataTable
  const transformedUsers =
    users?.map(user => ({
      ...user,
      name: `${user.firstName} ${user.lastName}`,
    })) || [];

  const handleToggleUserStatus = async (item: ModeratorInfo) => {
    if (item.id !== currentUser?.id && item?.intial) {
      showToast('You cannot change the status of this user', 'error');
      return;
    }

    const newStatus = item?.status === 'active' ? 'suspend' : 'active';
    const actionText = newStatus === 'suspend' ? 'suspended' : 'activated';

    try {
      await changeStatus({
        id: item.id,
        status: newStatus,
      });
      showToast(`User ${item.firstName} ${item.lastName} ${actionText} successfully`, 'success');
    } catch (error) {
      console.error(`Error ${actionText.slice(0, -1)}ing user:`, error);
    }
  };
  const handleDeleteUser = async () => {
    if (selectedItem) {
      try {
        await deleteUser(selectedItem?.id);
        setSelectedItem(null);
        onDeleteClose();
        showToast(`User ${selectedItem.firstName} ${selectedItem.lastName} deleted successfully`, 'success');
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  // Define table columns matching the design
  const columns: TableColumn[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: item => <span className="text-sm text-mainText dark:text-gray-200">{item?.role?.name || 'N/A'}</span>,
    },
  ];

  // Define custom actions for users
  const actions: TableAction[] = currentUser
    ? (() => {
        const actionsList: TableAction[] = [
          {
            key: 'details',
            label: 'Details',
            onAction: (item: ModeratorInfo) => navigate(`/users/${item.id}`),
          },
        ];

        // Add actions only if user has permission
        if (currentUser?.role?.permissions?.users?.update) {
          actionsList.push({
            key: 'toggle-status',
            label: (item: ModeratorInfo) => (item?.status === 'active' ? 'Suspend' : 'Activate'),
            color: 'warning' as const,
            onAction: handleToggleUserStatus,
          });
        }
        // Add delete action only if user has permission
        if (currentUser?.role?.permissions?.users?.delete) {
          actionsList.push({
            key: 'delete',
            label: 'Delete',
            color: 'danger' as const,
            onAction: (item: ModeratorInfo) => {
              setSelectedItem(item);
              onOpenDelete();
            },
          });
        }

        return actionsList;
      })()
    : [];

  return (
    <>
      <Card className="dark:bg-gray-800/50">
        <CardBody>
          <DataTable
            data={transformedUsers}
            columns={columns}
            actions={actions}
            isLoading={isLoading}
            selectable={true}
            selectedItems={selectedKeys}
            onSelectionChange={setSelectedKeys}
            emptyContent="No users found"
            pageSize={pageSize || 10}
            totalItems={totalItems || 0}
            currentPage={currentPage}
            onPageChange={onPageChange}
          />
        </CardBody>
      </Card>

      {isOpenDelete && selectedItem && (
        <DeleteModal
          isOpen={isOpenDelete}
          onClose={() => {
            setSelectedItem(null);
            onDeleteClose();
          }}
          onOpenChange={onDeleteChange}
          deleteHandler={handleDeleteUser}
          deleteMessage={`Are You sure you want to Delete ${selectedItem?.firstName} ${selectedItem?.lastName}?`}
          isPending={isPendingDelete}
          title="User"
        />
      )}
    </>
  );
};
