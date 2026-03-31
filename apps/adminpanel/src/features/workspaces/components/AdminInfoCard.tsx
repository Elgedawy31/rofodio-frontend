import React, { useState } from 'react';
import { Button, Input } from '@heroui/react';
import { Edit, User } from 'lucide-react';
import CardContainer from '@rofodio/ui/card-container';

import { useUpdateWorkspace } from '../hooks';
import type { WorkspaceAdmin } from '../types';

interface AdminInfoCardProps {
  adminData: WorkspaceAdmin;
  onSave?: (data: WorkspaceAdmin) => void;
  workspaceId: string;
}

export const AdminInfoCard: React.FC<AdminInfoCardProps> = ({ adminData: initialData, workspaceId }) => {
  const [adminData, setAdminData] = useState<WorkspaceAdmin>(initialData);
  const [isEditing, setIsEditing] = useState(false);

  const { mutateAsync, isPending } = useUpdateWorkspace(workspaceId);

  const handleInputChange = (field: keyof WorkspaceAdmin, value: string) => {
    setAdminData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    try {
      // Transform AdminData to the expected adminInfo format
      const workspaceAdmin: any = {
        workspaceAdmin: {
          fullName: adminData.fullName,
          email: adminData.email,
          phoneNumber: adminData.phoneNumber,
          country: adminData.country,
          city: adminData.city,
        },
      };

      // Send the workspaceAdmin object to the API
      await mutateAsync(workspaceAdmin);

      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update workspace admin:', error);
    }
  };

  const handleCancel = () => {
    setAdminData(initialData);
    setIsEditing(false);
  };

  return (
    <CardContainer className="relative">
      {/* Card Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
            <User className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Admin Information</h2>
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
          {/* Workspace Owner Name */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Workspace Owner Name</label>
            {isEditing ? (
              <Input
                value={adminData.fullName}
                onChange={e => handleInputChange('fullName', e.target.value)}
                variant="bordered"
                size="lg"
                classNames={{
                  input: 'text-gray-900 dark:text-white',
                  inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-purple-500 focus-within:border-purple-500',
                }}
              />
            ) : (
              <p className="text-base font-medium text-gray-900 dark:text-white py-3">{adminData.fullName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Phone Number</label>
            {isEditing ? (
              <Input
                value={adminData.phoneNumber}
                onChange={e => handleInputChange('phoneNumber', e.target.value)}
                variant="bordered"
                size="lg"
                classNames={{
                  input: 'text-gray-900 dark:text-white',
                  inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-purple-500 focus-within:border-purple-500',
                }}
              />
            ) : (
              <p className="text-base font-medium text-gray-900 dark:text-white py-3">{adminData.phoneNumber}</p>
            )}
          </div>

          {/* City / State */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">City / State</label>
            {isEditing ? (
              <Input
                value={adminData.city}
                onChange={e => handleInputChange('city', e.target.value)}
                variant="bordered"
                size="lg"
                classNames={{
                  input: 'text-gray-900 dark:text-white',
                  inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-purple-500 focus-within:border-purple-500',
                }}
              />
            ) : (
              <p className="text-base font-medium text-gray-900 dark:text-white py-3">{adminData.city}</p>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Admin Email */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Admin Email</label>
            {isEditing ? (
              <Input
                value={adminData.email}
                onChange={e => handleInputChange('email', e.target.value)}
                variant="bordered"
                size="lg"
                type="email"
                classNames={{
                  input: 'text-gray-900 dark:text-white',
                  inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-purple-500 focus-within:border-purple-500',
                }}
              />
            ) : (
              <p className="text-base font-medium text-gray-900 dark:text-white py-3">{adminData.email}</p>
            )}
          </div>

          {/* Country */}
          <div>
            <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Country</label>
            {isEditing ? (
              <Input
                value={adminData.country}
                onChange={e => handleInputChange('country', e.target.value)}
                variant="bordered"
                size="lg"
                classNames={{
                  input: 'text-gray-900 dark:text-white',
                  inputWrapper: 'border-gray-300 dark:border-gray-600 hover:border-purple-500 focus-within:border-purple-500',
                }}
              />
            ) : (
              <p className="text-base font-medium text-gray-900 dark:text-white py-3">{adminData.country}</p>
            )}
          </div>
        </div>
      </div>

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
            isLoading={isPending}
            isDisabled={isPending}
            className="bg-[#14004A] dark:bg-[#6B5CA9] text-white hover:bg-[#14004A]/90 dark:hover:bg-[#6B5CA9]/90 px-6 py-2 font-medium">
            {isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      )}
    </CardContainer>
  );
};
