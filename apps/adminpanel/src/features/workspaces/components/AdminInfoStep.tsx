import { useFormContext, Controller } from 'react-hook-form';
import { Input, Card, CardBody } from '@heroui/react';
import { UserCheck } from 'lucide-react';
import type { CreateWorkspaceFormData } from '../schemas/workspace-schemas';

export const AdminInfoStep = () => {
  const {
    control,
    formState: { errors },
  } = useFormContext<CreateWorkspaceFormData>();

  return (
    <Card className="w-full bg-gray-100 dark:bg-gray-800">
      <CardBody className="p-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
            <UserCheck className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Information</h2>
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Workspace Owner Name */}
          <div>
            <Controller
              name="adminInfo.ownerName"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  labelPlacement="outside"
                  label="Workspace Owner Name"
                  placeholder="Enter Admin full name"
                  variant="bordered"
                  size="lg"
                  isRequired
                  isInvalid={!!errors.adminInfo?.ownerName}
                  errorMessage={errors.adminInfo?.ownerName?.message}
                  classNames={{
                    label: 'text-gray-700 dark:text-gray-300 font-medium',
                    input: 'text-gray-900 dark:text-white',
                    inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-blue-500 focus-within:border-blue-500',
                  }}
                />
              )}
            />
          </div>

          {/* Admin Email */}
          <div>
            <Controller
              name="adminInfo.email"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  labelPlacement="outside"
                  label="Admin Email"
                  placeholder="Adminname@gmail.com"
                  type="email"
                  variant="bordered"
                  size="lg"
                  isRequired
                  isInvalid={!!errors.adminInfo?.email}
                  errorMessage={errors.adminInfo?.email?.message}
                  classNames={{
                    label: 'text-gray-700 dark:text-gray-300 font-medium',
                    input: 'text-gray-900 dark:text-white',
                    inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-blue-500 focus-within:border-blue-500',
                  }}
                />
              )}
            />
          </div>

          {/* Password */}
          <div>
            <Controller
              name="adminInfo.password"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  labelPlacement="outside"
                  label="Password"
                  placeholder="Enter admin password"
                  type="password"
                  variant="bordered"
                  size="lg"
                  isRequired
                  isInvalid={!!errors.adminInfo?.password}
                  errorMessage={errors.adminInfo?.password?.message}
                  classNames={{
                    label: 'text-gray-700 dark:text-gray-300 font-medium',
                    input: 'text-gray-900 dark:text-white',
                    inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-blue-500 focus-within:border-blue-500',
                  }}
                />
              )}
            />
          </div>

          {/* Phone Number */}
          <div>
            <Controller
              name="adminInfo.phoneNumber"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  labelPlacement="outside"
                  label="Phone Number"
                  placeholder="+1(334)5252154"
                  variant="bordered"
                  size="lg"
                  isInvalid={!!errors.adminInfo?.phoneNumber}
                  errorMessage={errors.adminInfo?.phoneNumber?.message}
                  classNames={{
                    label: 'text-gray-700 dark:text-gray-300 font-medium',
                    input: 'text-gray-900 dark:text-white',
                    inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-blue-500 focus-within:border-blue-500',
                  }}
                />
              )}
            />
          </div>

          {/* Country */}
          <div>
            <Controller
              name="adminInfo.country"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  labelPlacement="outside"
                  label="Country"
                  placeholder="USA"
                  variant="bordered"
                  size="lg"
                  isRequired
                  isInvalid={!!errors.adminInfo?.country}
                  errorMessage={errors.adminInfo?.country?.message}
                  classNames={{
                    label: 'text-gray-700 dark:text-gray-300 font-medium',
                    input: 'text-gray-900 dark:text-white',
                    inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-blue-500 focus-within:border-blue-500',
                  }}
                />
              )}
            />
          </div>

          {/* City / State */}
          <div>
            <Controller
              name="adminInfo.cityState"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  labelPlacement="outside"
                  label="City / State"
                  placeholder="Alabama"
                  variant="bordered"
                  size="lg"
                  isRequired
                  isInvalid={!!errors.adminInfo?.cityState}
                  errorMessage={errors.adminInfo?.cityState?.message}
                  classNames={{
                    label: 'text-gray-700 dark:text-gray-300 font-medium',
                    input: 'text-gray-900 dark:text-white',
                    inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-blue-500 focus-within:border-blue-500',
                  }}
                />
              )}
            />
          </div>
        </div>
      </CardBody>
    </Card>
  );
};
