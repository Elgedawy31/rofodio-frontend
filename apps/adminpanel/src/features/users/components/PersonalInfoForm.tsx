import { z } from 'zod';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Button, Select, SelectItem } from '@heroui/react';
import showToast from '@rofodio/utils/show-toast';
import { editUserSchema } from '../schemas';
import { useEditUser } from '../hooks';
import { useGetRoles } from '../hooks';
import type { Role } from '../types/role';
import { inputStyles, selectStyles } from '../utils';
import { useCurrentUser } from '@/features/auth/hooks';

// Extract personal info schema from the edit user schema
const personalInfoSchema = editUserSchema.pick({
  firstName: true,
  lastName: true,
  role: true,
  email: true,
  phone: true,
  country: true,
  city: true,
  postalCode: true,
});

export type PersonalInfoData = z.infer<typeof personalInfoSchema>;

interface PersonalInfoFormProps {
  initialData?: Partial<{
    firstName: string;
    lastName: string;
    role: Role | string | null;
    email: string;
    phone: string;
    country: string;
    city: string;
    postalCode: string;
  }>;
  userId: string;
  onSuccess: () => void;
  onCancel: () => void;
  isEditing: boolean;
}

const PersonalInfoForm = ({ initialData, userId, onSuccess, onCancel, isEditing }: PersonalInfoFormProps) => {
  const { data: currentUser } = useCurrentUser({});
  const { mutateAsync: editUser } = useEditUser({ currentUser });
  const { data: rolesData, isLoading: isLoadingRoles } = useGetRoles({
    page: 1,
    limit: 100,
  });
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    getValues,
  } = useForm<PersonalInfoData>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      firstName: initialData?.firstName || '',
      lastName: initialData?.lastName || '',
      role:
        typeof initialData?.role === 'object' && initialData?.role
          ? initialData.role.id
          : typeof initialData?.role === 'string'
            ? initialData.role
            : '',
      email: initialData?.email || '',
      phone: initialData?.phone || '',
      country: initialData?.country || '',
      city: initialData?.city || '',
      postalCode: initialData?.postalCode || '',
    },
  });

  // Helper function to get role name by ID
  const getRoleName = (roleId: string) => {
    const role = rolesData?.roles?.find(r => r.id === roleId);
    return role?.name || roleId;
  };

  const handleFormSubmit = async (data: PersonalInfoData) => {
    try {
      // Transform data to match User type structure
      const updateData = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        role: data.role,
        phone: data.phone,
        country: data.country,
        city: data.city,
        postalCode: data.postalCode,
      };

      await editUser({ id: userId, user: updateData });
      showToast('Personal information updated successfully', 'success');
      onSuccess();
    } catch (error) {
      console.error('Error updating personal info:', error);
      // showToast('Failed to update personal information', 'error');
    }
  };

  if (!isEditing) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
        <div>
          <label className="text-sm font-medium text-[#474747] dark:text-white">First Name</label>
          <p className="mt-1 text-[#000000] font-medium dark:text-white">{getValues('firstName')}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-[#474747] dark:text-white">Last Name</label>
          <p className="mt-1 text-[#000000] font-medium dark:text-white">{getValues('lastName')}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-[#474747] dark:text-white">Role</label>
          <p className="mt-1 text-[#000000] font-medium dark:text-white">{getRoleName(getValues('role'))}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-[#474747] dark:text-white">Email - Address</label>
          <p className="mt-1 text-[#000000] font-medium dark:text-white">{getValues('email')}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-[#474747] dark:text-white">Phone Number</label>
          <p className="mt-1 text-[#000000] font-medium dark:text-white">{getValues('phone')}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-[#474747] dark:text-white">Country</label>
          <p className="mt-1 text-[#000000] font-medium dark:text-white">{getValues('country')}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-[#474747] dark:text-white">City / State</label>
          <p className="mt-1 text-[#000000] font-medium dark:text-white">{getValues('city')}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-[#474747] dark:text-white">Postal Code</label>
          <p className="mt-1 text-[#000000] font-medium dark:text-white">{getValues('postalCode')}</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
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
              isInvalid={!!errors.firstName}
              errorMessage={errors.firstName?.message}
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
                })) || []
              }
              label="Role"
              labelPlacement="outside"
              placeholder="Select role"
              isLoading={isLoadingRoles}
              selectedKeys={[field.value]}
              onSelectionChange={keys => {
                const selectedRole = Array.from(keys)[0];
                if (selectedRole) {
                  field.onChange(selectedRole);
                } else {
                  field.onChange('');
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
      <div className="flex justify-end gap-4 mt-6">
        <Button type="button" variant="bordered" onPress={onCancel} isDisabled={isSubmitting} aria-label="Cancel personal information changes">
          Cancel
        </Button>
        <Button
          type="submit"
          className="bg-[#1E284C] text-white"
          isDisabled={isSubmitting}
          isLoading={isSubmitting}
          aria-label="Save personal information changes">
          Save Changes
        </Button>
      </div>
    </form>
  );
};

export default PersonalInfoForm;
