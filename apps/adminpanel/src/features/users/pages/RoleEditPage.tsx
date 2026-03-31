import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button, Input, Textarea, Breadcrumbs, BreadcrumbItem, useDisclosure } from '@heroui/react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import showToast from '@rofodio/utils/show-toast';
import CardContainer from '@rofodio/ui/card-container';

import { editRoleSchema, type EditRoleFormData } from '../schemas';
import { useEditRole } from '../hooks';
import { useDeleteRole } from '../hooks';
import { useGetRoleById } from '../hooks';
import { PERMISSIONS } from '../utils';
import NoDataMsg from '@/shared/ui/NoData';
import { RoleEditPermissionsSection } from '../components';
import SectionHead from '@/shared/ui/SectionHead';
import { MapPinned } from 'lucide-react';
import DeleteModal from '@rofodio/ui/del-modal';
import type { CRUDPermissions } from '../types';

const defaultValues: EditRoleFormData = {
  name: '',
  description: '',
  permissions: PERMISSIONS,
};

const RoleEditPage = () => {
  const { roleId: id } = useParams();
  const navigate = useNavigate();
  const { isOpen: isOpenDelete, onOpen: onOpenDelete, onOpenChange: onDeleteChange, onClose: onDeleteClose } = useDisclosure();

  const { mutateAsync: editRole } = useEditRole();
  const { mutateAsync: deleteRole, isPending: isPendingDelete } = useDeleteRole();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
    reset,
  } = useForm<EditRoleFormData>({
    resolver: zodResolver(editRoleSchema),
    defaultValues,
  });

  const watchedPermissions = watch('permissions');

  const { data: role, isLoading: isLoadingRole, isError } = useGetRoleById(id || '', !!id);

  // Load role data when component mounts or role changes
  useEffect(() => {
    if (role) {
      // Transform API data to form format
      const formData: EditRoleFormData = {
        name: role.name,
        description: role.description,
        permissions: role.permissions || PERMISSIONS,
      };
      reset(formData);
    }
  }, [role, reset]);

  const handleCRUDPermissionToggle = (permissionKey: string, crudAction: keyof CRUDPermissions, checked: boolean) => {
    setValue(`permissions.${permissionKey}.${crudAction}` as any, checked);
  };

  const handleFullAccessToggle = (permissionKey: string, checked: boolean) => {
    setValue(`permissions.${permissionKey}.create` as any, checked);
    setValue(`permissions.${permissionKey}.read` as any, checked);
    setValue(`permissions.${permissionKey}.update` as any, checked);
    setValue(`permissions.${permissionKey}.delete` as any, checked);
  };

  const isFullAccess = (permission: EditRoleFormData['permissions'][keyof EditRoleFormData['permissions']]) => {
    return permission.create && permission.read && permission.update && permission.delete;
  };

  const onSubmit = async (data: EditRoleFormData) => {
    try {
      const roleData = {
        name: data.name,
        description: data.description,
        permissions: data.permissions,
      };

      await editRole({ id: id || '', role: roleData });
      showToast('Role updated successfully', 'success');
      navigate('/users');
    } catch (error) {
      console.error('Error updating role:', error);
      // showToast('Failed to update role. Please try again.', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteRole(id || '');
      showToast('Role deleted successfully', 'success');
      navigate('/users');
    } catch (error) {
      console.error('Error deleting role:', error);
      // showToast('Failed to delete role. Please try again.', 'error');
    }
  };

  const handleSaveRole = () => {
    handleSubmit(onSubmit)();
  };

  if (isLoadingRole) {
    return (
      <div className="w-full flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  if (!isLoadingRole && isError) return <NoDataMsg title="Role Not Found" message="The role you are trying to edit does not exist." />;
  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <Breadcrumbs>
        <BreadcrumbItem onPress={() => navigate('/users')}>Users & Roles</BreadcrumbItem>
        <BreadcrumbItem onPress={() => navigate(`/users/roles/${role?.id}`)}>Role Details</BreadcrumbItem>
        <BreadcrumbItem>Edit Role</BreadcrumbItem>
      </Breadcrumbs>
      {role && (
        <CardContainer>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-10">
              {/* Basic Information */}
              <div className="space-y-6">
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Role Name"
                      placeholder="Enter role name"
                      labelPlacement="outside"
                      classNames={{
                        input: 'text-gray-900 dark:text-white',
                        inputWrapper: 'rounded-md border border-[#E4E5E7] dark:border-gray-600 bg-white dark:bg-gray-800',
                        label: 'font-medium text-[#474747] dark:text-gray-200',
                      }}
                      isInvalid={!!errors.name}
                      errorMessage={errors.name?.message}
                    />
                  )}
                />

                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <Textarea
                      {...field}
                      label="Description"
                      placeholder="Add Description"
                      labelPlacement="outside"
                      minRows={3}
                      classNames={{
                        input: 'text-gray-900 dark:text-white',
                        inputWrapper: 'rounded-md border border-[#E4E5E7] dark:border-gray-600 bg-white dark:bg-gray-800',
                        label: 'font-medium text-[#474747] dark:text-gray-200',
                      }}
                      isInvalid={!!errors.description}
                      errorMessage={errors.description?.message}
                    />
                  )}
                />
              </div>

              {/* Permissions Section */}
              <div className="space-y-9">
                <SectionHead title="Permissions" icon={MapPinned} className="gap-4" titleClassName="text-lg text-gray-900 dark:text-white" />
                <RoleEditPermissionsSection
                  permissions={watchedPermissions}
                  onCRUDPermissionToggle={handleCRUDPermissionToggle}
                  onFullAccessToggle={handleFullAccessToggle}
                  isFullAccess={isFullAccess}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-8 pt-6">
                <Button
                  variant="bordered"
                  className="w-[220px] h-12 border-[#F44336] text-red-600 hover:bg-red-50 dark:border-red-600 dark:text-[#F44336] dark:hover:bg-red-900/20"
                  onPress={onOpenDelete}
                  isDisabled={isSubmitting}
                  aria-label="Delete role">
                  Delete
                </Button>
                <Button
                  className="w-[220px] h-12 bg-[#1E284C] dark:bg-[#1e6eaf] text-white font-medium rounded-lg hover:bg-[#2A3B5C] dark:hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onPress={handleSaveRole}
                  isDisabled={isSubmitting}
                  isLoading={isSubmitting}
                  aria-label="Save role changes">
                  {isSubmitting ? 'Saving...' : 'Save'}
                </Button>
              </div>
            </div>
          </form>
        </CardContainer>
      )}
      {isOpenDelete && (
        <DeleteModal
          isOpen={isOpenDelete}
          onClose={onDeleteClose}
          onOpenChange={onDeleteChange}
          deleteHandler={handleDelete}
          deleteMessage={`Are You sure you want to Delete ${role?.name} Role?`}
          isPending={isPendingDelete}
          title="Role"
        />
      )}
    </div>
  );
};

export default RoleEditPage;
