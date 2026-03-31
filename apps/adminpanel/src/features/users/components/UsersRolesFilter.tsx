import { useState, useEffect } from 'react';
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Select, SelectItem, Divider } from '@heroui/react';
import { X } from 'lucide-react';
import { useGetRoles } from '../hooks';

const levelOfControlOptions = [
  { key: 'full', label: 'Full' },
  { key: 'high', label: 'High' },
  { key: 'medium', label: 'Medium' },
  { key: 'low', label: 'Low' },
];

const userStatusOptions = [
  { key: 'active', label: 'Active' },
  // { key: 'inactive', label: 'Inactive' },
  { key: 'suspend', label: 'Suspended' },
  // { key: 'banned', label: 'Banned' },
];

export interface FilterOptions {
  // Role filters
  roleType?: string;
  levelOfControl?: string;
  // User filters
  userStatus?: string;
  userRole?: string;
}

type UserFilterProps = {
  isOpen: boolean;
  onClose: () => void;
  onOpenChange: (isOpen: boolean) => void;
  onApplyFilters: (filters: FilterOptions) => void;
  initialFilters?: FilterOptions;
};
const UsersRolesFilter = ({ isOpen, onClose, onOpenChange, onApplyFilters, initialFilters }: UserFilterProps) => {
  const [filters, setFilters] = useState<FilterOptions>({
    roleType: '',
    levelOfControl: '',
    userStatus: '',
    userRole: '',
  });

  const { data: rolesData } = useGetRoles({
    page: 1,
    limit: 100,
  });

  const roleTypes =
    rolesData?.roles.map(role => ({
      key: role?.id,
      label: role?.name,
    })) || [];
  // Initialize filters when modal opens or initialFilters change
  useEffect(() => {
    if (initialFilters) {
      setFilters(initialFilters);
    }
  }, [initialFilters, isOpen]);

  const handleFilterChange = (key: keyof FilterOptions, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === '' ? undefined : value,
    }));
  };

  const handleApply = () => {
    // Remove empty string values and undefined values
    const cleanedFilters = Object.entries(filters).reduce((acc, [key, value]) => {
      if (value && value !== '') {
        acc[key as keyof FilterOptions] = value;
      }
      return acc;
    }, {} as FilterOptions);

    onApplyFilters(cleanedFilters);
    onClose();
  };

  const handleClearAll = () => {
    const clearedFilters = {
      roleType: '',
      levelOfControl: '',
      userStatus: '',
      userRole: '',
    };
    setFilters(clearedFilters);
    onApplyFilters({});
  };

  const hasActiveFilters = Object.values(filters).some(value => value && value !== '');

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      classNames={{
        base: 'bg-white rounded-lg shadow-lg dark:bg-gray-800 max-h-[81vh] overflow-y-visible',
        header: 'border-b border-gray-200 dark:border-gray-700 px-6 py-4',
        body: 'px-6 py-4 overflow-y-auto',
        footer: 'px-6 py-4',
        closeButton: 'hidden',
      }}>
      <ModalContent>
        {onClose => (
          <>
            <ModalHeader className="flex justify-between items-center gap-1">
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold">Filter</span>
                {hasActiveFilters && (
                  <Button
                    size="sm"
                    variant="light"
                    onPress={handleClearAll}
                    aria-label="Clear all filters"
                    className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
                    Clear All
                  </Button>
                )}
              </div>
              <Button
                isIconOnly
                variant="light"
                onPress={onClose}
                size="sm"
                aria-label="Close filter modal"
                className="text-gray-500 hover:text-gray-700 dark:text-gray-200 dark:hover:text-gray-50 border-2 border-gray-800 dark:border-gray-50 rounded-full !min-w-1 w-6 h-6">
                <X size={15} />
              </Button>
            </ModalHeader>
            <ModalBody>
              {/* role filters */}
              <div>
                <h4 className="text-[#474747] dark:text-white mb-3">Role</h4>
                {/* <Select
                  label="Type"
                  labelPlacement="outside-left"
                  placeholder="Select type"
                  aria-label="Select role type"
                  selectedKeys={filters.roleType ? [filters.roleType] : []}
                  onSelectionChange={keys => {
                    const selectedKey = Array.from(keys)[0] as string;
                    handleFilterChange('roleType', selectedKey || '');
                  }}
                  classNames={{
                    base: 'flex justify-between mb-3',
                    label: 'capitalize text-[#808081] dark:text-gray-200',
                    mainWrapper: 'w-[100px]',
                    trigger: '!bg-transparent shadow-none p-0',
                    popoverContent: 'w-fit',
                  }}>
                  {roleTypes.map(type => (
                    <SelectItem key={type.key}>{type.label}</SelectItem>
                  ))}
                </Select> */}
                <Select
                  label="Level of control"
                  labelPlacement="outside-left"
                  placeholder="Select Level"
                  aria-label="Select level of control"
                  selectedKeys={filters.levelOfControl ? [filters.levelOfControl] : []}
                  onSelectionChange={keys => {
                    const selectedKey = Array.from(keys)[0] as string;
                    handleFilterChange('levelOfControl', selectedKey || '');
                  }}
                  classNames={{
                    base: 'flex justify-between',
                    label: 'capitalize text-[#808081] dark:text-gray-200',
                    mainWrapper: 'w-[100px]',
                    trigger: '!bg-transparent shadow-none p-0',
                    popoverContent: 'w-fit',
                  }}>
                  {levelOfControlOptions.map(level => (
                    <SelectItem key={level.key}>{level.label}</SelectItem>
                  ))}
                </Select>
              </div>
              <Divider />
              {/* user filters */}
              <div>
                <h4 className="text-[#474747] dark:text-white mb-3">User</h4>
                <Select
                  label="Status"
                  labelPlacement="outside-left"
                  placeholder="Select status"
                  aria-label="Select user status"
                  selectedKeys={filters.userStatus ? [filters.userStatus] : []}
                  onSelectionChange={keys => {
                    const selectedKey = Array.from(keys)[0] as string;
                    handleFilterChange('userStatus', selectedKey || '');
                  }}
                  classNames={{
                    base: 'flex justify-between mb-3',
                    label: 'capitalize text-[#808081] dark:text-gray-200',
                    mainWrapper: 'w-[100px]',
                    trigger: '!bg-transparent shadow-none p-0',
                    popoverContent: 'w-fit',
                  }}>
                  {userStatusOptions.map(status => (
                    <SelectItem key={status.key}>{status.label}</SelectItem>
                  ))}
                </Select>
                <Select
                  label="Role"
                  labelPlacement="outside-left"
                  placeholder="Select role"
                  aria-label="Select user role"
                  selectedKeys={filters.userRole ? [filters.userRole] : []}
                  onSelectionChange={keys => {
                    const selectedKey = Array.from(keys)[0] as string;
                    handleFilterChange('userRole', selectedKey || '');
                  }}
                  classNames={{
                    base: 'flex justify-between',
                    label: 'capitalize text-[#808081] dark:text-gray-200',
                    mainWrapper: 'w-[100px]',
                    trigger: '!bg-transparent shadow-none p-0',
                    popoverContent: 'w-fit',
                  }}>
                  {roleTypes.map(role => (
                    <SelectItem key={role.key}>{role.label}</SelectItem>
                  ))}
                </Select>
              </div>
              <Divider />
            </ModalBody>
            <ModalFooter>
              <Button
                className="bg-[#1E284C] dark:bg-[#1e6eaf] text-[#FDFDFD] font-medium rounded-3xl w-[102px] h-10"
                onPress={handleApply}
                aria-label="Apply filters">
                Apply
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  );
};

export default UsersRolesFilter;
