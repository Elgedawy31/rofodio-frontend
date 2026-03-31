import { useFormContext, Controller } from 'react-hook-form';
import { Input, Switch, Card, CardBody } from '@heroui/react';
import { Building2 } from 'lucide-react';
import UniUploadDoc from '@rofodio/ui/uni-upload-doc';
import { useCallback, useMemo } from 'react';
import type { CreateWorkspaceFormData } from '../schemas/workspace-schemas';

export const WorkspaceInfoStep = () => {
  const {
    control,
    formState: { errors },
    setValue,
  } = useFormContext<CreateWorkspaceFormData>();

  const handleLogoChange = useCallback(
    (files: any[]) => {
      const logoFiles = files.filter(file => 'file' in file).map(item => item.file);
      setValue('workspaceInfo.logo', logoFiles, { shouldValidate: true });
    },
    [setValue]
  );

  // Memoize classNames to prevent object recreation
  const inputClassNames = useMemo(
    () => ({
      label: 'text-gray-700 dark:text-gray-300 font-medium',
      input: 'text-gray-900 dark:text-white',
      inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-orange-500 focus-within:border-orange-500',
    }),
    []
  );

  return (
    <Card className="w-full bg-gray-100 dark:bg-gray-800">
      <CardBody className="p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
              <Building2 className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Workspace Information</h2>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
            <Controller
              name="workspaceInfo.isActive"
              control={control}
              render={({ field }) => <Switch isSelected={field.value} onValueChange={field.onChange} color="secondary" size="lg" />}
            />
          </div>
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Workspace Name */}
          <div>
            <Controller
              name="workspaceInfo.workspaceName"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  labelPlacement="outside"
                  label="Workspace name"
                  placeholder="Roofing pros"
                  variant="bordered"
                  size="lg"
                  isInvalid={!!errors.workspaceInfo?.workspaceName}
                  errorMessage={errors.workspaceInfo?.workspaceName?.message}
                  classNames={inputClassNames}
                />
              )}
            />
          </div>

          {/* Domain */}
          <div>
            <Controller
              name="workspaceInfo.domain"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  labelPlacement="outside"
                  label="Domain"
                  placeholder="example.com"
                  variant="bordered"
                  size="lg"
                  isInvalid={!!errors.workspaceInfo?.domain}
                  errorMessage={errors.workspaceInfo?.domain?.message}
                  classNames={{
                    label: 'text-gray-700 dark:text-gray-300 font-medium',
                    input: 'text-gray-900 dark:text-white',
                    inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-orange-500 focus-within:border-orange-500',
                  }}
                />
              )}
            />
          </div>

          {/* Phone Number */}
          <div>
            <Controller
              name="workspaceInfo.phoneNumber"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  labelPlacement="outside"
                  label="Phone Number"
                  placeholder="+1(334)5252154"
                  variant="bordered"
                  size="lg"
                  isInvalid={!!errors.workspaceInfo?.phoneNumber}
                  errorMessage={errors.workspaceInfo?.phoneNumber?.message}
                  classNames={{
                    label: 'text-gray-700 dark:text-gray-300 font-medium',
                    input: 'text-gray-900 dark:text-white',
                    inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-orange-500 focus-within:border-orange-500',
                  }}
                />
              )}
            />
          </div>

          {/* Country */}
          <div>
            <Controller
              name="workspaceInfo.country"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  labelPlacement="outside"
                  label="Country"
                  placeholder="USA"
                  variant="bordered"
                  size="lg"
                  isInvalid={!!errors.workspaceInfo?.country}
                  errorMessage={errors.workspaceInfo?.country?.message}
                  classNames={{
                    label: 'text-gray-700 dark:text-gray-300 font-medium',
                    input: 'text-gray-900 dark:text-white',
                    inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-orange-500 focus-within:border-orange-500',
                  }}
                />
              )}
            />
          </div>

          {/* City / State */}
          <div>
            <Controller
              name="workspaceInfo.cityState"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  labelPlacement="outside"
                  label="City / State"
                  placeholder="Alabama"
                  variant="bordered"
                  size="lg"
                  isInvalid={!!errors.workspaceInfo?.cityState}
                  errorMessage={errors.workspaceInfo?.cityState?.message}
                  classNames={{
                    label: 'text-gray-700 dark:text-gray-300 font-medium',
                    input: 'text-gray-900 dark:text-white',
                    inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-orange-500 focus-within:border-orange-500',
                  }}
                />
              )}
            />
          </div>

          {/* Postal Code */}
          <div>
            <Controller
              name="workspaceInfo.postalCode"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  labelPlacement="outside"
                  label="Postal Code"
                  placeholder="122344"
                  variant="bordered"
                  size="lg"
                  isInvalid={!!errors.workspaceInfo?.postalCode}
                  errorMessage={errors.workspaceInfo?.postalCode?.message}
                  classNames={{
                    label: 'text-gray-700 dark:text-gray-300 font-medium',
                    input: 'text-gray-900 dark:text-white',
                    inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-orange-500 focus-within:border-orange-500',
                  }}
                />
              )}
            />
          </div>
        </div>

        {/* Logo Upload */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Workspace logo</h3>
          <UniUploadDoc
            fileType="images"
            maxFiles={1}
            onFilesChange={handleLogoChange}
            description="Drag and drop your logo here or browse"
            showFileList={true}
            className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6"
          />
          {errors.workspaceInfo?.logo && <p className="text-red-500 text-sm mt-2">{errors.workspaceInfo.logo.message}</p>}
        </div>
      </CardBody>
    </Card>
  );
};
