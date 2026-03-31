import UniCard from '@rofodio/ui/uni-card';
import { Checkbox } from '@heroui/react';
import { PERMISSIONLABELS, CRUDLABELS, checkboxStyles } from '../utils';
import type { CRUDPermissions } from '../types';

interface RoleEditPermissionsSectionProps {
  permissions: Record<string, CRUDPermissions>;
  onCRUDPermissionToggle: (permissionKey: string, crudAction: keyof CRUDPermissions, checked: boolean) => void;
  onFullAccessToggle: (permissionKey: string, checked: boolean) => void;
  isFullAccess: (permission: CRUDPermissions) => boolean;
  className?: string;
}

const RoleEditPermissionsSection = ({
  permissions,
  onCRUDPermissionToggle,
  onFullAccessToggle,
  isFullAccess,
  className = 'grid grid-cols-1 sm:grid-cols-2 gap-6',
}: RoleEditPermissionsSectionProps) => {
  return (
    <div className={`${className}`}>
      {Object.entries(permissions).map(([permissionKey, permission]) => (
        <UniCard key={permissionKey} className="py-6 px-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">{PERMISSIONLABELS[permissionKey as keyof typeof PERMISSIONLABELS]}</h3>
            <Checkbox
              isSelected={isFullAccess(permission)}
              onValueChange={checked => onFullAccessToggle(permissionKey, checked)}
              classNames={checkboxStyles}>
              Full Access
            </Checkbox>
          </div>

          <div className="flex items-center justify-between flex-wrap gap-4">
            {Object.entries(CRUDLABELS).map(([crudAction, label]) => (
              <Checkbox
                key={crudAction}
                isSelected={permission[crudAction as keyof CRUDPermissions]}
                onValueChange={checked => onCRUDPermissionToggle(permissionKey, crudAction as keyof CRUDPermissions, checked)}
                classNames={checkboxStyles}>
                {label}
              </Checkbox>
            ))}
          </div>
        </UniCard>
      ))}
    </div>
  );
};

export default RoleEditPermissionsSection;
