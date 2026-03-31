import { useState } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Select, SelectItem } from '@heroui/react';
import { Settings, X } from 'lucide-react';
import type { ModeratorInfo } from '../types';
import SectionHead from '@/shared/ui/SectionHead';
import { useGetUsers } from '../hooks';

type AssignRoleModalProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onClose: () => void;
  onAssign: (selectedUserIds: string[]) => void;
  isPending?: boolean;
  roleId?: number;
  preSelectedUsers?: string[];
};

const AssignRoleModal = ({ isOpen, onOpenChange, onClose, onAssign, isPending = false, preSelectedUsers = [] }: AssignRoleModalProps) => {
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set(preSelectedUsers));

  // Fetch users using the useGetUsers hook
  const { data: usersData, isLoading } = useGetUsers({ limit: 100 });

  const handleAssign = () => {
    const selectedUserIds = Array.from(selectedUsers);
    onAssign(selectedUserIds);
  };

  const handleCancel = () => {
    setSelectedUsers(new Set(preSelectedUsers));
    onClose();
  };

  // Convert users to the format expected by Select component
  const userOptions =
    usersData?.moderators?.map((user: ModeratorInfo) => ({
      key: user.id,
      label: `${user?.firstName} ${user?.lastName}`,
      email: user.email,
    })) || [];

  return (
    <Modal
      backdrop="opaque"
      isOpen={isOpen}
      onClose={handleCancel}
      onOpenChange={onOpenChange}
      size="md"
      classNames={{
        base: 'bg-white rounded-lg shadow-lg dark:bg-gray-800 mx-4 max-w-md w-full',
        header: 'border-b border-gray-200 dark:border-gray-700 px-4 sm:px-6 py-4',
        body: 'px-4 sm:px-6 py-4',
        footer: 'px-4 sm:px-6 py-4',
        closeButton: 'hidden',
      }}>
      <ModalContent>
        <>
          {/* Header */}
          <ModalHeader className="flex justify-between items-center gap-1">
            <SectionHead title="Assign Role" icon={Settings} iconSize={18} titleClassName="text-lg text-gray-900 dark:text-white" />
            <Button
              isIconOnly
              variant="light"
              onPress={handleCancel}
              size="sm"
              aria-label="Close assign role modal"
              className="text-gray-500 hover:text-gray-700 dark:text-gray-200 dark:hover:text-gray-50 border-2 border-gray-800 dark:border-gray-50 rounded-full !min-w-1 w-6 h-6">
              <X size={15} />
            </Button>
          </ModalHeader>

          <ModalBody>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Participants</label>
                <Select
                  aria-label="Select participants"
                  className="max-w-full"
                  placeholder="Select participants"
                  selectedKeys={selectedUsers}
                  selectionMode="multiple"
                  onSelectionChange={keys => setSelectedUsers(keys as Set<string>)}
                  isLoading={isLoading}
                  isDisabled={isLoading || isPending}
                  isMultiline
                  variant="bordered"
                  classNames={{
                    trigger: 'min-h-[48px] bg-gray-50 dark:bg-gray-700 py-2',
                    value: 'text-gray-700 dark:text-gray-300',
                  }}
                  renderValue={items => {
                    if (items.length === 0) {
                      return <span className="text-gray-500">Select participants</span>;
                    }
                    return (
                      <div className="flex flex-wrap gap-1.5 w-full">
                        {items.map(item => {
                          const user = userOptions.find(u => u.key === item.key);
                          return (
                            <div
                              key={item.key}
                              className="inline-flex items-center gap-2 rounded-lg bg-[#E1E9FFBD] dark:bg-blue-400 px-2 py-1 font-medium text-[#474747] z-50">
                              <span>{user?.label}</span>
                              <X
                                size={16}
                                onMouseDown={e => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  // Remove the user from selection
                                  const newSelected = new Set(selectedUsers);
                                  newSelected.delete(item.key as string);
                                  setSelectedUsers(newSelected);
                                }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    );
                  }}>
                  {userOptions.map(user => (
                    <SelectItem key={user.key} textValue={user.label}>
                      <div className="flex flex-col">
                        <span className="font-medium">{user.label}</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">{user.email}</span>
                      </div>
                    </SelectItem>
                  ))}
                </Select>

                {/* Show selected users count */}
                {selectedUsers.size > 0 && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    Selected: {selectedUsers.size} participant{selectedUsers.size !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </div>
          </ModalBody>

          <ModalFooter className="gap-3">
            <Button variant="bordered" onPress={handleCancel} className="flex-1" isDisabled={isPending} aria-label="Cancel role assignment">
              Cancel
            </Button>
            <Button
              color="primary"
              onPress={handleAssign}
              isLoading={isPending}
              className="flex-1 bg-[#1E284C] text-white"
              isDisabled={selectedUsers.size === 0}
              aria-label="Assign role to selected users">
              {isPending ? 'Assigning...' : 'Assign'}
            </Button>
          </ModalFooter>
        </>
      </ModalContent>
    </Modal>
  );
};

export default AssignRoleModal;
