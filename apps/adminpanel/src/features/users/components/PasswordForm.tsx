import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input, Button } from '@heroui/react';
import showToast from '@rofodio/utils/show-toast';
import { editUserSchema } from '../schemas';
import { z } from 'zod';
import { useEditUser } from '../hooks';
import { inputStyles } from '../utils';

// Extract password schema from the user schema
const passwordSchema = editUserSchema.pick({
  password: true,
  oldPassword: true,
});

export type PasswordData = z.infer<typeof passwordSchema>;

interface PasswordFormProps {
  initialData?: Partial<PasswordData>;
  userId: string;
  onSuccess: () => void;
  onCancel: () => void;
  isEditing: boolean;
}

const PasswordForm = ({ userId, onSuccess, onCancel, isEditing }: PasswordFormProps) => {
  const { mutateAsync: editUser } = useEditUser();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<PasswordData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      password: '',
      oldPassword: '',
      // memorablePhrase: initialData?.memorablePhrase || '',
    },
  });

  const handleFormSubmit = async (data: PasswordData) => {
    try {
      // Update user password using the edit user hook
      await editUser({
        id: userId,
        user: {
          password: data.password,
          oldPassword: data.oldPassword,
          // memorablePhrase: data.memorablePhrase,
        } as any,
      });
      showToast('Password updated successfully', 'success');
      reset();
      onSuccess();
    } catch (error) {
      console.error('Error updating password:', error);
      // showToast('Failed to update password', 'error');
    }
  };

  if (!isEditing) {
    return (
      // <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
        <div>
          <label className="text-sm font-medium text-[#474747] dark:text-white">Password</label>
          <p className="mt-1 text-[#000000] font-medium dark:text-white">••••••••</p>
        </div>
        {/* <div>
          <label className="text-sm font-medium text-[#474747] dark:text-white">A memorable phrase to remember your password</label>
          <p className="mt-1 text-[#000000] font-medium dark:text-white">{initialData?.memorablePhrase || 'Nouran Khaled Abdelwahab'}</p>
        </div> */}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
        <Controller
          name="oldPassword"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              label="Old password"
              type="password"
              placeholder="Enter old password"
              labelPlacement="outside"
              classNames={inputStyles}
              isInvalid={!!errors.oldPassword}
              errorMessage={errors.oldPassword?.message}
            />
          )}
        />
        <Controller
          name="password"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              label="Password"
              type="password"
              placeholder="Enter new password"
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
      <div className="flex justify-end gap-4 mt-6">
        <Button type="button" variant="bordered" onPress={onCancel} isDisabled={isSubmitting} aria-label="Cancel password changes">
          Cancel
        </Button>
        <Button
          type="submit"
          className="bg-[#1E284C] text-white"
          isDisabled={isSubmitting}
          isLoading={isSubmitting}
          aria-label="Save password changes">
          Save Changes
        </Button>
      </div>
    </form>
  );
};

export default PasswordForm;
