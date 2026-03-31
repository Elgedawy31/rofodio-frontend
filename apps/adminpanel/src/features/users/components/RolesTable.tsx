import { useState } from 'react';
import { Card, CardBody, useDisclosure } from '@heroui/react';
import { useNavigate } from 'react-router-dom';
import { DataTable } from '@/shared/ui/DataTable';
import DeleteModal from '@rofodio/ui/del-modal';
import AssignRoleModal from './AssignRoleModal';
import showToast from '@rofodio/utils/show-toast';
import type { TableColumn, TableAction } from '@/shared/ui/DataTable';
import type { Role } from '../types/role';
import type { ModeratorInfo } from '../types';
import { useDeleteRole } from '../hooks';
import { useAssignRole } from '../hooks';

interface RolesTableProps {
  roles: Role[];
  currentUser?: ModeratorInfo | null;
  isLoading?: boolean;
  totalItems?: number;
  currentPage?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
}

export const RolesTable = ({ roles, currentUser, isLoading, totalItems, pageSize, currentPage, onPageChange }: RolesTableProps) => {
  const navigate = useNavigate();
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const { isOpen: isOpenDelete, onOpen: onOpenDelete, onOpenChange: onDeleteChange, onClose: onDeleteClose } = useDisclosure();
  const { isOpen: isOpenAssign, onOpen: onOpenAssign, onOpenChange: onAssignChange, onClose: onAssignClose } = useDisclosure();

  const { mutateAsync: deleteRole, isPending: isPendingDelete } = useDeleteRole();
  const { mutateAsync: asignRole, isPending: isPendingAssign } = useAssignRole();
  // Define table columns matching the design
  const columns: TableColumn[] = [
    { key: 'name', label: 'Role Name', sortable: true, render: item => item.name },
    { key: 'description', label: 'Description', sortable: true },
    { key: 'numberOfPermissions', label: 'Permissions', sortable: true },
    { key: 'users', label: 'Users', sortable: true },
    { key: 'loc', label: 'Level of control', sortable: false },
  ];

  // Define custom actions for roles
  const actions: TableAction[] = currentUser
    ? (() => {
        const actionsList: TableAction[] = [
          {
            key: 'details',
            label: 'Details',
            onAction: item => navigate(`/users/roles/${item?.id}`),
          },
        ];

        // Add actions only if user has permission
        if (currentUser?.role?.permissions?.users?.update) {
          actionsList.push(
            {
              key: 'edit',
              label: 'Edit Role',
              onAction: item => navigate(`/users/roles/${item?.id}/edit`),
            },
            {
              key: 'assign',
              label: 'Assign To',
              onAction: item => {
                setSelectedRole(item);
                onOpenAssign();
              },
            }
          );
        }

        // Add delete action only if user has permission
        if (currentUser?.role?.permissions?.users?.delete) {
          actionsList.push({
            key: 'delete',
            label: 'Delete',
            color: 'danger' as const,
            onAction: item => {
              setSelectedRole(item);
              onOpenDelete();
            },
          });
        }

        return actionsList;
      })()
    : [];

  const assignRoleHandler = async (selectedUserIds: string[]) => {
    if (!selectedRole) return;
    try {
      await asignRole({ id: selectedRole.id, moderatorIds: selectedUserIds });
      setSelectedRole(null);
      onAssignClose();
      showToast('Role assigned successfully', 'success');
    } catch (error) {
      console.error('Error assigning role:', error);
    }
  };
  const deleteRoleHandler = async () => {
    if (!selectedRole) return;
    try {
      await deleteRole(selectedRole.id);
      setSelectedRole(null);
      onDeleteClose();
      showToast('Role deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting role:', error);
    }
  };

  return (
    <>
      <Card className="dark:bg-gray-800/50">
        <CardBody>
          <DataTable
            data={roles}
            columns={columns}
            actions={actions}
            selectable={true}
            selectedItems={selectedKeys}
            onSelectionChange={setSelectedKeys}
            isLoading={isLoading}
            emptyContent="No roles found"
            pageSize={pageSize || 10}
            totalItems={totalItems || 0}
            currentPage={currentPage}
            onPageChange={onPageChange}
          />
        </CardBody>
      </Card>
      {isOpenDelete && selectedRole && (
        <DeleteModal
          isOpen={isOpenDelete}
          onClose={() => {
            setSelectedRole(null);
            onDeleteClose();
          }}
          onOpenChange={onDeleteChange}
          deleteHandler={deleteRoleHandler}
          deleteMessage={`Are You sure you want to Delete ${selectedRole?.name} Role?`}
          isPending={isPendingDelete}
          title="Role"
        />
      )}
      {isOpenAssign && selectedRole && (
        <AssignRoleModal
          isOpen={isOpenAssign}
          onClose={() => {
            setSelectedRole(null);
            onAssignClose();
          }}
          onOpenChange={onAssignChange}
          onAssign={assignRoleHandler}
          roleId={+selectedRole.id}
          isPending={isPendingAssign}
        />
      )}
    </>
  );
};
