import { User, Users, Lock } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { BreadcrumbItem, Breadcrumbs, Button } from '@heroui/react';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import CardContainer from '@rofodio/ui/card-container';

import UniCard from '@rofodio/ui/uni-card';
import SectionHead from '@/shared/ui/SectionHead';
import NoDataMsg from '@/shared/ui/NoData';
import { RolePermissionsSection } from '../components';
import { useCurrentUser } from '@/features/auth/hooks';
import { useGetRoleById } from '../hooks';

const RoleDetailsPage = () => {
  const navigate = useNavigate();
  const { roleId } = useParams();

  const { data: role, isLoading, isError } = useGetRoleById(roleId ? roleId : '', !!roleId);
  const { data: currentUser } = useCurrentUser({});

  if (isError && !isLoading) return <NoDataMsg title="Role not found" message="The requested role does not exist or has been deleted." />;
  return (
    <div className="p-6 space-y-8">
      <Breadcrumbs>
        <BreadcrumbItem onPress={() => navigate('/users')}>Users & Roles</BreadcrumbItem>
        <BreadcrumbItem>Role Details</BreadcrumbItem>
      </Breadcrumbs>
      {!isLoading && role && (
        <CardContainer className="space-y-6">
          {/* Role Header */}
          <UniCard>
            <div className="flex justify-between items-center">
              <SectionHead title={role.name} icon={User} />
              {currentUser?.role?.permissions?.users?.update && (
                <Button
                  className="w-[178px] h-12 rounded-2xl bg-[#1E284C] dark:bg-[#1e6eaf] text-[#FDFDFD] text-xl font-medium"
                  onPress={() => navigate('edit')}
                  aria-label="Edit role">
                  Edit
                </Button>
              )}
            </div>
            <p className="text-[#474747] dark:text-gray-300 capitalize ml-8 mt-2">{role?.loc}</p>
          </UniCard>
          {/* Stats Cards */}
          <UniCard>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {/* Number of Super Admins Card */}
              <UniCard>
                <p className="text-[#474747] dark:text-gray-400 mb-4 text-center">Number of users</p>
                <div className="flex items-center gap-[14px]">
                  <div className="w-14 h-14 bg-[#FF76151A] dark:bg-orange-900/30 rounded-full flex items-center justify-center">
                    <Users className="w-8 h-8 text-[#FF7615] dark:text-orange-400" />
                  </div>
                  <p className="text-4xl font-bold text-mainText dark:text-gray-200">{role?.users}</p>
                </div>
              </UniCard>

              {/* Number of Permissions Card */}
              <UniCard>
                <p className="text-[#474747] dark:text-gray-400 mb-4 text-center">Number of Permissions</p>
                <div className="flex items-center gap-[14px]">
                  <div className="w-14 h-14 bg-[#FF76151A] dark:bg-orange-900/30 rounded-full flex items-center justify-center">
                    <Lock className="w-8 h-8 text-[#FF7615] dark:text-orange-400" />
                  </div>
                  <p className="text-4xl font-bold text-mainText dark:text-gray-200">{role?.numberOfPermissions}</p>
                </div>
              </UniCard>
            </div>
          </UniCard>
          {/* Permissions Section */}
          <RolePermissionsSection permissions={role.permissions} />
        </CardContainer>
      )}
      {isLoading && <LoadingSpinner />}
    </div>
  );
};

export default RoleDetailsPage;
