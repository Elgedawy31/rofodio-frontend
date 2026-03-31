import { useNavigate } from 'react-router-dom';
import { Contact, User, Lock, MapPinned } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BreadcrumbItem, Breadcrumbs, Input, Button, Select, SelectItem } from '@heroui/react';

import { createUserSchema, type CreateUserFormData } from '../schemas';
import CardContainer from '@rofodio/ui/card-container';

import SectionHead from '@/shared/ui/SectionHead';
import showToast from '@rofodio/utils/show-toast';
import { inputStyles, PERMISSIONS, selectStyles } from '../utils';
import { useCreateUser } from '../hooks';
import { useGetRoles } from '../hooks';
import { RoleEditPermissionsSection } from '../components';
import type { CRUDPermissions } from '../types';

const defaultValues: CreateUserFormData = {
  firstName: '',
  lastName: '',
  role: '',
  email: '',
  phone: '',
  country: '',
  city: '',
  postalCode: '',
  password: '',
  memorablePhrase: '',
  permissions: PERMISSIONS,
};

const NewUserPage = () => {
  const navigate = useNavigate();
  const { mutateAsync: createUser } = useCreateUser();

  const { data: rolesData, isLoading: isLoadingRoles } = useGetRoles({
    page: 1,
    limit: 100,
  });

  const {
    control,
    watch,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
    defaultValues,
  });

  const watchedPermissions = watch('permissions');

  const handleCRUDPermissionToggle = (permissionKey: string, crudAction: keyof CRUDPermissions, checked: boolean) => {
    setValue(`permissions.${permissionKey}.${crudAction}` as any, checked);
  };

  const handleFullAccessToggle = (permissionKey: string, checked: boolean) => {
    setValue(`permissions.${permissionKey}.create` as any, checked);
    setValue(`permissions.${permissionKey}.read` as any, checked);
    setValue(`permissions.${permissionKey}.update` as any, checked);
    setValue(`permissions.${permissionKey}.delete` as any, checked);
  };

  const isFullAccess = (permission: CreateUserFormData['permissions'][keyof CreateUserFormData['permissions']]) => {
    return permission.create && permission.read && permission.update && permission.delete;
  };

  const onSubmit = async (data: CreateUserFormData) => {
    try {
      await createUser(data);
      showToast('User created successfully', 'success');
      navigate('/users');
    } catch (error) {
      console.error('Error creating user:', error);
      // showToast('Failed to create user. Please try again.', 'error');
    }
  };

  const handleCancel = () => {
    navigate('/users');
  };

  return (
    <div className="p-6">
      <Breadcrumbs>
        <BreadcrumbItem onPress={() => navigate('/users')}>Users & Roles</BreadcrumbItem>
        <BreadcrumbItem>New User</BreadcrumbItem>
      </Breadcrumbs>
      <div className="mt-8 space-y-10">
        <SectionHead title="New User" icon={User} iconSize={32} titleClassName="font-medium" />
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="space-y-8">
            {/* Personal Information */}
            <CardContainer className="space-y-6">
              <SectionHead title="Personal Information" icon={Contact} iconSize={32} titleClassName="text-xl dark-text-gray-200" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
                <Controller
                  name="firstName"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="First Name"
                      type="text"
                      placeholder="Enter first name"
                      labelPlacement="outside"
                      classNames={inputStyles}
                      isInvalid={!!errors?.firstName}
                      errorMessage={errors?.firstName?.message}
                    />
                  )}
                />
                <Controller
                  name="lastName"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Last Name"
                      type="text"
                      placeholder="Enter last name"
                      labelPlacement="outside"
                      classNames={inputStyles}
                      isInvalid={!!errors.lastName}
                      errorMessage={errors.lastName?.message}
                    />
                  )}
                />
                <Controller
                  name="role"
                  control={control}
                  render={({ field }) => (
                    <Select
                      classNames={selectStyles}
                      items={
                        rolesData?.roles?.map(role => ({
                          key: role.id,
                          label: role.name,
                          perms: role.permissions,
                        })) || []
                      }
                      label="Role"
                      labelPlacement="outside"
                      placeholder="Select role"
                      isLoading={isLoadingRoles}
                      selectedKeys={[field.value]}
                      onSelectionChange={keys => {
                        const selectedRoleId = Array.from(keys)[0];
                        if (selectedRoleId) {
                          field.onChange(selectedRoleId);
                          const rolePermissions = rolesData?.roles?.find(role => role.id === selectedRoleId)?.permissions || PERMISSIONS;
                          setValue('permissions', rolePermissions);
                        } else {
                          field.onChange('');
                          setValue('permissions', PERMISSIONS);
                        }
                      }}
                      isInvalid={!!errors.role}
                      errorMessage={errors.role?.message}>
                      {role => <SelectItem>{role.label}</SelectItem>}
                    </Select>
                  )}
                />
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Email - Address"
                      type="email"
                      placeholder="Enter email address"
                      labelPlacement="outside"
                      classNames={inputStyles}
                      isInvalid={!!errors.email}
                      errorMessage={errors.email?.message}
                    />
                  )}
                />
                <Controller
                  name="phone"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Phone Number"
                      type="tel"
                      placeholder="Enter phone number"
                      labelPlacement="outside"
                      classNames={inputStyles}
                      isInvalid={!!errors.phone}
                      errorMessage={errors.phone?.message}
                    />
                  )}
                />
                <Controller
                  name="country"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Country"
                      type="text"
                      placeholder="Enter country"
                      labelPlacement="outside"
                      classNames={inputStyles}
                      isInvalid={!!errors.country}
                      errorMessage={errors.country?.message}
                    />
                  )}
                />
                <Controller
                  name="city"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="City / State"
                      type="text"
                      placeholder="Enter city or state"
                      labelPlacement="outside"
                      classNames={inputStyles}
                      isInvalid={!!errors.city}
                      errorMessage={errors.city?.message}
                    />
                  )}
                />
                <Controller
                  name="postalCode"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Postal Code"
                      type="text"
                      placeholder="Enter postal code"
                      labelPlacement="outside"
                      classNames={inputStyles}
                      isInvalid={!!errors.postalCode}
                      errorMessage={errors.postalCode?.message}
                    />
                  )}
                />
              </div>
            </CardContainer>

            {/* Password Section */}
            <CardContainer className="space-y-9">
              <SectionHead title="Password" icon={Lock} iconSize={32} titleClassName="text-xl dark-text-gray-200" />
              {/* <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6"> */}
              <div>
                <Controller
                  name="password"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="Password"
                      type="password"
                      placeholder="Enter password"
                      labelPlacement="outside"
                      classNames={inputStyles}
                      isInvalid={!!errors.password}
                      errorMessage={errors.password?.message}
                    />
                  )}
                />
                {/* <Controller
                  name="memorablePhrase"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      label="A memorable phrase to remember your password"
                      type="text"
                      placeholder="Enter a memorable phrase"
                      labelPlacement="outside"
                      classNames={inputStyles}
                    />
                  )}
                /> */}
              </div>
            </CardContainer>
            {/* Permissions Section */}
            {watch('role') && (
              <CardContainer className="space-y-9">
                <SectionHead title="Permissions" icon={MapPinned} className="gap-4" titleClassName="text-lg text-gray-900 dark:text-white" />
                <RoleEditPermissionsSection
                  permissions={watchedPermissions}
                  onCRUDPermissionToggle={handleCRUDPermissionToggle}
                  onFullAccessToggle={handleFullAccessToggle}
                  isFullAccess={isFullAccess}
                />
              </CardContainer>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-8 pt-6">
            <Button
              type="button"
              variant="bordered"
              className="w-[220px] h-12 rounded-2xl border-gray-300 text-xl font-medium text-[#000000] hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
              onPress={handleCancel}
              isDisabled={isSubmitting}
              aria-label="Cancel user creation">
              Cancel
            </Button>
            <Button
              type="submit"
              className="w-[220px] h-12 rounded-2xl bg-[#1E284C] dark:bg-[#1e6eaf] text-xl text-white font-medium hover:bg-[#2A3B5C] dark:hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              isDisabled={isSubmitting}
              isLoading={isSubmitting}
              aria-label="Save new user">
              {isSubmitting ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewUserPage;
