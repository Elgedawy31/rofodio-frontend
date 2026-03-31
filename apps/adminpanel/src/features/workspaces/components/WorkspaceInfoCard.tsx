import React, { useState } from 'react';
import { Button, Input, Avatar, Switch } from '@heroui/react';
import { Edit, Building2 } from 'lucide-react';
import CardContainer from '@rofodio/ui/card-container';

import UniUploadDoc from '@rofodio/ui/uni-upload-doc';
import { useUpdateWorkspace } from '../hooks';
import useUploadFile from '@/shared/hooks/useUploadFile';
import type { Workspace } from '../types/workspace';

interface WorkspaceData {
  name: string;
  domain: string;
  phoneNumber: string;
  country: string;
  city: string;
  logo: string;
}

interface WorkspaceInfoCardProps {
  workspaceData: WorkspaceData;
  workspaceId: string;
  originalWorkspace: Workspace;
}

export const WorkspaceInfoCard: React.FC<WorkspaceInfoCardProps> = ({ workspaceData: initialData, workspaceId, originalWorkspace }) => {
  const [workspaceData, setWorkspaceData] = useState<WorkspaceData>(initialData);
  const [isEditing, setIsEditing] = useState(false);
  const [logoFiles, setLogoFiles] = useState<any[]>([]);
  const [postalCode, setPostalCode] = useState(originalWorkspace.postalCode || '');
  const [city, setCity] = useState(originalWorkspace.city || '');
  const [isActive, setIsActive] = useState(originalWorkspace.isActive);
  const [isExistingLogoDeleted, setIsExistingLogoDeleted] = useState(false);

  const { mutateAsync, isPending } = useUpdateWorkspace(workspaceId);
  const { mutateAsync: uploadFile, isPending: isUploading } = useUploadFile();

  const handleInputChange = (field: keyof WorkspaceData, value: string) => {
    setWorkspaceData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    try {
      let logoPath = '';

      // Handle logo upload if a new logo file is selected
      if (logoFiles.length > 0 && 'file' in logoFiles[0]) {
        const logoFile = logoFiles[0].file;

        try {
          // Upload the logo file
          const uploadResult = await uploadFile(logoFile);
          logoPath = uploadResult?.name || '';
        } catch (error) {
          console.error('Logo upload failed:', error);
          // The error handling is already done in the hook
          return; // Stop form submission if logo upload fails
        }
      }

      // Prepare update data matching API structure
      const updateData: any = {
        name: workspaceData.name,
        phoneNumber: workspaceData.phoneNumber,
        country: workspaceData.country,
        city: city,
        postalCode: postalCode,
        isActive: isActive,
      };

      // Handle logo field based on user actions
      if (logoPath) {
        // New logo uploaded (this takes priority over deletion)
        updateData.logo = logoPath;
      } else if (isExistingLogoDeleted) {
        // Existing logo deleted and no new logo uploaded, send empty string to remove it
        updateData.logo = '';
      }
      // If neither condition is met, don't include logo field (no changes)

      await mutateAsync(updateData);

      // Reset states after successful save
      setLogoFiles([]);
      setIsExistingLogoDeleted(false);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update workspace:', error);
    }
  };

  const handleCancel = () => {
    setWorkspaceData(initialData);
    setLogoFiles([]);
    setPostalCode(originalWorkspace.postalCode || '');
    setCity(originalWorkspace.city || '');
    setIsActive(originalWorkspace.isActive);
    setIsExistingLogoDeleted(false);
    setIsEditing(false);
  };

  const handleLogoFilesChange = (files: any[]) => {
    setLogoFiles(files);
  };

  const handleDeleteExistingLogo = () => {
    setIsExistingLogoDeleted(true);
  };

  // Prepare existing logo file for UniUploadDoc
  const logoUrl = originalWorkspace.logo;
  const existingLogoFiles =
    originalWorkspace.logo && !isExistingLogoDeleted
      ? [
          {
            name: 'Current Logo',
            url: logoUrl,
            type: 'jpg', // Set proper file type for image preview
            uploadDate: 'Existing',
          },
        ]
      : [];

  return (
    <CardContainer className="relative">
      {/* Card Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
            <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Workspace Information</h2>
        </div>

        {/* Edit Button */}
        <Button
          onPress={() => setIsEditing(!isEditing)}
          className="bg-[#14004A] dark:bg-[#6B5CA9] text-white hover:bg-[#14004A]/90 dark:hover:bg-[#6B5CA9]/90 px-6 py-2 font-medium"
          startContent={<Edit className="w-4 h-4" />}>
          {isEditing ? 'Cancel' : 'Edit'}
        </Button>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Workspace Name */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Workspace Name</label>
            {isEditing ? (
              <Input
                value={workspaceData.name}
                onChange={e => handleInputChange('name', e.target.value)}
                variant="bordered"
                size="lg"
                classNames={{
                  input: 'text-gray-900 dark:text-white',
                  inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-blue-500 focus-within:border-blue-500',
                }}
              />
            ) : (
              <p className="text-base font-medium text-gray-900 dark:text-white py-3">{workspaceData.name}</p>
            )}
          </div>

          {/* Phone Number */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Phone Number</label>
            {isEditing ? (
              <Input
                value={workspaceData.phoneNumber}
                onChange={e => handleInputChange('phoneNumber', e.target.value)}
                variant="bordered"
                size="lg"
                classNames={{
                  input: 'text-gray-900 dark:text-white',
                  inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-blue-500 focus-within:border-blue-500',
                }}
              />
            ) : (
              <p className="text-base font-medium text-gray-900 dark:text-white py-3">{workspaceData.phoneNumber}</p>
            )}
          </div>

          {/* City */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">City</label>
            {isEditing ? (
              <Input
                value={city}
                onChange={e => setCity(e.target.value)}
                variant="bordered"
                size="lg"
                classNames={{
                  input: 'text-gray-900 dark:text-white',
                  inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-blue-500 focus-within:border-blue-500',
                }}
              />
            ) : (
              <p className="text-base font-medium text-gray-900 dark:text-white py-3">{city}</p>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Domain */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Domain</label>
            {isEditing ? (
              <Input
                value={workspaceData.domain}
                onChange={e => handleInputChange('domain', e.target.value)}
                variant="bordered"
                size="lg"
                classNames={{
                  input: 'text-gray-900 dark:text-white',
                  inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-blue-500 focus-within:border-blue-500',
                }}
              />
            ) : (
              <p className="text-base font-medium text-gray-900 dark:text-white py-3">{workspaceData.domain}</p>
            )}
          </div>

          {/* Country */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Country</label>
            {isEditing ? (
              <Input
                value={workspaceData.country}
                onChange={e => handleInputChange('country', e.target.value)}
                variant="bordered"
                size="lg"
                classNames={{
                  input: 'text-gray-900 dark:text-white',
                  inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-blue-500 focus-within:border-blue-500',
                }}
              />
            ) : (
              <p className="text-base font-medium text-gray-900 dark:text-white py-3">{workspaceData.country}</p>
            )}
          </div>

          {/* Postal Code */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Postal Code</label>
            {isEditing ? (
              <Input
                value={postalCode}
                onChange={e => setPostalCode(e.target.value)}
                variant="bordered"
                size="lg"
                classNames={{
                  input: 'text-gray-900 dark:text-white',
                  inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-blue-500 focus-within:border-blue-500',
                }}
              />
            ) : (
              <p className="text-base font-medium text-gray-900 dark:text-white py-3">{postalCode}</p>
            )}
          </div>

          {/* Workspace Status */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Workspace Status</label>
            {isEditing ? (
              <div className="flex items-center gap-3 py-2">
                <Switch
                  isSelected={isActive}
                  onValueChange={setIsActive}
                  color="success"
                  size="lg"
                  classNames={{
                    wrapper: 'group-data-[selected=true]:bg-green-500',
                  }}
                />
                <span className="text-base font-medium text-gray-900 dark:text-white">{isActive ? 'Active' : 'Inactive'}</span>
              </div>
            ) : (
              <div className="flex items-center gap-3 py-3">
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    isActive
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                  }`}>
                  {isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Workspace Logo Upload Section */}
      {isEditing && (
        <div className="mt-8">
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-4">Workspace Logo</label>
          <UniUploadDoc
            fileType="images"
            onFilesChange={handleLogoFilesChange}
            onDeleteExisting={handleDeleteExistingLogo}
            maxFiles={1}
            description="Upload workspace logo (PNG, JPG, JPEG, GIF, WEBP)"
            existingFiles={existingLogoFiles}
            showFileList={true}
          />
        </div>
      )}

      {/* Current Logo Display (when not editing) */}
      {!isEditing && (
        <div className="mt-8">
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Current Workspace Logo</label>
          <div className="flex items-center gap-3 py-2">
            <Avatar
              src={logoUrl}
              name={originalWorkspace.name}
              size="md"
              className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20"
              classNames={{
                name: 'text-blue-600 dark:text-blue-400 font-medium',
              }}
            />
            <span className="text-base font-medium text-gray-900 dark:text-white">{originalWorkspace.name}</span>
          </div>
        </div>
      )}

      {/* Action Buttons - Only show when editing */}
      {isEditing && (
        <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <Button
            onPress={handleCancel}
            variant="bordered"
            className="px-6 py-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">
            Cancel
          </Button>
          <Button
            onPress={handleSave}
            isLoading={isUploading || isPending}
            isDisabled={isUploading || isPending}
            className="bg-[#14004A] dark:bg-[#6B5CA9] text-white hover:bg-[#14004A]/90 dark:hover:bg-[#6B5CA9]/90 px-6 py-2 font-medium">
            {isUploading ? 'Uploading Logo...' : isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      )}
    </CardContainer>
  );
};
