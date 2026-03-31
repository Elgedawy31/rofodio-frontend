import { Settings } from 'lucide-react';
import UniCard from '@rofodio/ui/uni-card';
import SectionHead from '@/shared/ui/SectionHead';
import type { CRUDPermissions, UserPermissions } from '../types';
import CardContainer from '@rofodio/ui/card-container';

interface RolePermissionsSectionProps {
  permissions: UserPermissions;
  forRole?: boolean;
}

const cardMap = {
  role: UniCard,
  user: CardContainer,
};
const RolePermissionsSection = ({ permissions, forRole = true }: RolePermissionsSectionProps) => {
  const accessLevelMap = (permission: CRUDPermissions): string => {
    const { create, read, update, delete: deletePermission } = permission;

    // Full Access: All CRUD operations are enabled
    if (create && read && update && deletePermission) {
      return 'Full Access';
    }

    // Editor: Can create, read, and update (but not delete)
    if (create && read && update && !deletePermission) {
      return 'Editor';
    }

    // Viewer: Can only read
    if (!create && read && !update && !deletePermission) {
      return 'Viewer';
    }

    // Custom access level for other combinations
    const enabledActions = [create && 'Create', read && 'Read', update && 'Update', deletePermission && 'Delete'].filter(Boolean);

    if (enabledActions.length === 0) {
      return 'No Access';
    }

    // For partial permissions that don't match standard patterns
    return enabledActions.join(', ');
  };
  const CardComp = forRole ? cardMap.role : cardMap.user;
  return (
    <CardComp>
      {/* <SectionHead title="Personal Information" icon={Contact} iconSize={24} titleClassName="text-lg" /> */}

      <SectionHead
        title="Permissions"
        icon={Settings}
        className={`${forRole && 'gap-4'} text-black mb-6`}
        titleClassName={`${!forRole ? 'text-lg' : 'text-xl'}`}
      />
      <div className="space-y-6 sm:space-y-0 sm:grid grid-cols-2 gap-6">
        {Object.entries(permissions).map(([permissionKey, permission]) => (
          <UniCard key={permissionKey} className="flex items-center justify-between py-8 px-6">
            <span className="text-mainText dark:text-gray-200 font-medium text-lg">{permissionKey}</span>
            <span className="text-[#808081] dark:text-gray-400 text-medium">{accessLevelMap(permission)}</span>
          </UniCard>
        ))}
      </div>
    </CardComp>
  );
};

export default RolePermissionsSection;
