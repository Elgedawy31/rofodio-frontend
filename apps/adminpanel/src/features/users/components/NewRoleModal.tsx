import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Input, Textarea } from '@heroui/react';
import { Plus, X } from 'lucide-react';
import { createRoleSchema, type RoleFormData } from '../schemas';
import useAddRole from '../hooks/useAddRole';
import showToast from '@rofodio/utils/show-toast';
import { PERMISSIONS, inputStyles, textareaStyles } from '../utils/general';
import RoleEditPermissionsSection from './RoleEditPermissionsSection';
import type { CRUDPermissions } from '../types';

type NewRoleModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onOpenChange: (isOpen: boolean) => void;
};

const defaultValues: RoleFormData = {
  name: '',
  description: '',
  // levelOfControl: 'Medium',
  permissions: PERMISSIONS,
};

const NewRoleModal = ({ isOpen, onClose, onOpenChange }: NewRoleModalProps) => {
  const { mutateAsync: addRole } = useAddRole();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
    reset,
  } = useForm<RoleFormData>({
    resolver: zodResolver(createRoleSchema),
    defaultValues,
  });

  const watchedPermissions = watch('permissions');

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      reset(defaultValues);
    }
  }, [isOpen, reset]);

  const onSubmit = async (data: RoleFormData) => {
    try {
      const roleData = {
        name: data.name,
        description: data.description,
        // levelOfControl: data.levelOfControl,
        permissions: data.permissions,
      };
      await addRole(roleData);
      showToast('Role created successfully', 'success');
      onClose();
    } catch (error) {
      console.error('Error creating role:', error);
      // showToast('Failed to create role. Please try again.', 'error');
    }
  };

  const handleCancel = () => {
    reset(defaultValues);
    onClose();
  };

  const handleCRUDPermissionToggle = (permissionKey: string, crudAction: keyof CRUDPermissions, checked: boolean) => {
    setValue(`permissions.${permissionKey}.${crudAction}` as any, checked);
  };

  const handleFullAccessToggle = (permissionKey: string, checked: boolean) => {
    setValue(`permissions.${permissionKey}.create` as any, checked);
    setValue(`permissions.${permissionKey}.read` as any, checked);
    setValue(`permissions.${permissionKey}.update` as any, checked);
    setValue(`permissions.${permissionKey}.delete` as any, checked);
  };

  const isFullAccess = (permission: CRUDPermissions) => {
    return permission.create && permission.read && permission.update && permission.delete;
  };

  const handleCreateRole = () => {
    handleSubmit(onSubmit)();
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      size="sm"
      classNames={{
        wrapper: 'justify-end items-start',
        backdrop: 'bg-black/50',
        base: 'w-[461px] max-w-full bg-white rounded-l-lg shadow-xl dark:bg-gray-800 h-screen overflow-y-visible !m-0 rounded-r-none',
        header: 'px-6 py-4',
        body: 'px-6 py-4 overflow-y-auto flex-1',
        footer: 'px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0',
        closeButton: 'hidden',
      }}
      motionProps={{
        variants: {
          enter: {
            x: 0,
            opacity: 1,
            transition: {
              duration: 0.3,
              ease: 'easeOut',
            },
          },
          exit: {
            x: '100%',
            opacity: 0,
            transition: {
              duration: 0.2,
              ease: 'easeIn',
            },
          },
        },
      }}>
      <ModalContent className="h-full flex flex-col">
        {onClose => (
          <>
            <ModalHeader className="flex justify-between items-center gap-1 flex-shrink-0">
              <div className="flex items-center gap-2">
                <Plus size={18} className="border-2 border-gray-500 rounded-md p-1" />
                <span className="text-lg font-semibold text-gray-900 dark:text-white">New Role</span>
              </div>
              <Button
                isIconOnly
                variant="light"
                onPress={onClose}
                size="sm"
                aria-label="Close new role modal"
                className="text-gray-500 hover:text-gray-700 dark:text-gray-200 dark:hover:text-gray-50 border-2 border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 rounded-full !min-w-1 w-8 h-8">
                <X size={16} />
              </Button>
            </ModalHeader>
            <ModalBody>
              <form onSubmit={handleSubmit(onSubmit)}>
                <div className="space-y-6">
                  {/* Role Name Input */}
                  <div className="space-y-2">
                    <Controller
                      name="name"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          label="Role Name"
                          placeholder="Enter role name"
                          labelPlacement="outside"
                          classNames={inputStyles}
                          isInvalid={!!errors.name}
                          errorMessage={errors.name?.message}
                        />
                      )}
                    />
                  </div>

                  {/* Description Input */}
                  <div className="space-y-2">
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
                          classNames={textareaStyles}
                          isInvalid={!!errors.description}
                          errorMessage={errors.description?.message}
                        />
                      )}
                    />
                  </div>

                  {/* Permissions Section */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Permissions</h3>
                    <RoleEditPermissionsSection
                      permissions={watchedPermissions}
                      onCRUDPermissionToggle={handleCRUDPermissionToggle}
                      onFullAccessToggle={handleFullAccessToggle}
                      isFullAccess={isFullAccess}
                      className="space-y-6"
                    />
                  </div>
                </div>
              </form>
            </ModalBody>
            <ModalFooter>
              <div className="w-full flex gap-4">
                <Button
                  variant="bordered"
                  className="w-full h-12 border-gray-300 text-gray-700 hover:bg-gray-50"
                  onPress={handleCancel}
                  aria-label="Cancel role creation">
                  Cancel
                </Button>
                <Button
                  className="w-full h-12 bg-[#1E284C] dark:bg-[#1e6eaf] text-white font-medium rounded-lg hover:bg-[#2A3B5C] dark:hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onPress={handleCreateRole}
                  isDisabled={isSubmitting}
                  isLoading={isSubmitting}
                  aria-label="Create new role">
                  {isSubmitting ? 'Creating...' : 'Create'}
                </Button>
              </div>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default NewRoleModal;
