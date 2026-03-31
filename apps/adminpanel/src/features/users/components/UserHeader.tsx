import { Avatar, Select, SelectItem } from '@heroui/react';
import CardContainer from '@rofodio/ui/card-container';

import showToast from '@rofodio/utils/show-toast';
import type { ModeratorInfo } from '../types/user';
import { truncateText } from '@rofodio/utils/truncate.tsx';

import { useMediaQuery } from '@/shared/hooks';
import { useChangeStatus } from '../hooks';

interface UserHeaderProps {
  user: ModeratorInfo;
  currentUser?: ModeratorInfo | null;
  onStatusChange?: () => void;
}

const UserHeader = ({ user, currentUser, onStatusChange }: UserHeaderProps) => {
  const isMobile = useMediaQuery('(max-width: 600px)');
  const { mutateAsync: editUser } = useChangeStatus();

  const hasPermissions = currentUser?.role?.permissions?.users?.update && user?.id !== currentUser?.id && !user?.intial;

  const handleStatusChange = async (status: string) => {
    if (!hasPermissions) return;
    try {
      await editUser({
        id: user.id,
        status,
      });
      showToast(`User status updated to ${status}`, 'success');
      onStatusChange?.();
    } catch (error) {
      console.error('Error updating user status:', error);
      // showToast('Failed to update user status', 'error');
    }
  };

  return (
    <CardContainer className="sm:flex justify-between rounded-[36px]">
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <Avatar className="w-[108px] h-[108px]" src={user.avatar || `https://i.pravatar.cc/150?u=${70000}`} />
        <div className="space-y-3">
          <h2 className="text-3xl font-semibold text-[#000000] dark:text-white truncate">
            {truncateText(user.firstName + ' ' + user?.lastName, isMobile ? 15 : 19)}
          </h2>
          <p className="text-[#474747] dark:text-white">
            {user?.role && user?.role?.name + ' |'}{' '}
            {user.status === 'active'
              ? 'Active User'
              : // : user.status === 'inactive'
                //   ? 'Inactive User'
                user.status === 'suspend'
                ? 'Suspended User'
                : // : user.status === 'banned'
                  //   ? 'Banned User'
                  'Unknown Status'}
          </p>
          <p className="text-[#474747] dark:text-white">Email: {user.email}</p>
        </div>
      </div>
      <div className="flex flex-row-reverse justify-between sm:flex-col sm:items-end space-y-5">
        <Select
          disallowEmptySelection
          aria-label="status"
          selectedKeys={user.status ? [user.status] : []}
          isDisabled={!hasPermissions}
          onSelectionChange={keys => {
            const selectedStatus = Array.from(keys)[0] as string;
            if (selectedStatus && selectedStatus !== user.status) {
              handleStatusChange(selectedStatus);
            }
          }}
          classNames={{
            base: 'w-fit data-[selected]:text-white',
            trigger: `${
              user.status === 'active'
                ? 'bg-[#28A745]'
                : user.status === 'suspend'
                  ? 'bg-[#FFC107]'
                  : user.status === 'banned'
                    ? 'bg-[#DC3545]'
                    : 'bg-[#6C757D]'
            } w-[120px] h-12 text-white font-semibold rounded-2xl shadow-none`,
            value: 'text-white font-semibold !text-white group-data-[has-value=true]:text-white',
            innerWrapper: 'data-[has-value=true]:text-default-foreground',
            selectorIcon: 'text-white',
          }}>
          <SelectItem key="active">Active</SelectItem>
          {/* <SelectItem key="inactive">Inactive</SelectItem> */}
          <SelectItem key="suspend">Suspend</SelectItem>
          {/* <SelectItem key="banned">Banned</SelectItem> */}
        </Select>
        <div>
          <p className="text-[#474747] dark:text-gray-200">Last Login</p>
          <p className="font-medium text-[#808081] dark:text-gray-200">July 15,2024 9:30 AM</p>
        </div>
      </div>
    </CardContainer>
  );
};

export default UserHeader;
