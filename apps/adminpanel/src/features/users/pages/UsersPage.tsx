import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input, Button, useDisclosure } from '@heroui/react';
import { UsersTable } from '../components/UsersTable';
import { Filter, UserCog } from 'lucide-react';
import { UsersTabs } from '../components';
import { RolesTable } from '../components';
import { UsersRolesFilter, type FilterOptions } from '../components';
import { NewRoleModal } from '../components';
import SectionHead from '@/shared/ui/SectionHead';
import useGetRoles from '../hooks/useGetRoles';
import useGetUsers from '../hooks/useGetUsers';
import { useDebounce } from '@/shared/hooks';
import { useCurrentUser } from '@/features/auth/hooks';

const pageSize = 5;

export const UsersPage = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selected, setSelected] = useState<'users' | 'roles'>('users');
  const [activeFilters, setActiveFilters] = useState<FilterOptions>({});

  // Debounce search term with 500ms delay
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const { isOpen: isOpenFilter, onOpen: onOpenFilter, onOpenChange: onOpenChangeFilter, onClose: onCloseFilter } = useDisclosure();
  const { isOpen: isOpenAddRole, onOpen: onOpenAddRole, onOpenChange: onOpenChangeAddRole, onClose: onCloseAddRole } = useDisclosure();

  const { data: currentUser } = useCurrentUser({});

  const { data: usersData, isLoading } = useGetUsers({
    page: currentPage,
    limit: pageSize,
    q: debouncedSearchTerm,
    status: activeFilters.userStatus,
    role: activeFilters.userRole,
    enabled: selected === 'users' && currentUser?.role?.permissions?.users?.read,
  });
  const { data: rolesData, isLoading: isLoadingRoles } = useGetRoles({
    page: currentPage,
    limit: pageSize,
    q: debouncedSearchTerm,
    enabled: selected === 'roles' && currentUser?.role?.permissions?.users?.read,
    loc: activeFilters.levelOfControl,
  });

  const handleApplyFilters = (filters: FilterOptions) => {
    setActiveFilters(filters);
  };

  const hasActiveFilters = Object.keys(activeFilters).length > 0;

  // Reset to first page when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm]);

  // handle if the last page is not existed after delete user or role
  useEffect(() => {
    if (selected === 'users' && usersData?.moderators?.length === 0 && currentPage > 1) {
      setCurrentPage(prevPage => prevPage - 1);
    } else if (selected === 'roles' && rolesData?.roles?.length === 0 && currentPage > 1) {
      setCurrentPage(prevPage => prevPage - 1);
    }
  }, [usersData, rolesData]);

  return (
    <div className="p-6 space-y-6">
      {/* main head  */}
      <div className="space-y-2 sm:space-y-0 sm:flex items-center justify-between mb-4">
        <SectionHead title="Users & Roles" icon={UserCog} />
        {currentUser?.role?.permissions?.users?.create && (
          <div className="flex gap-4 ">
            <Button
              variant="bordered"
              className="w-[178px] h-12 rounded-2xl text-xl font-medium "
              onPress={onOpenAddRole}
              aria-label="Create new role">
              New Role
            </Button>
            <Button
              className="w-[178px] h-12 rounded-2xl bg-[#1E284C] text-[#FDFDFD] text-xl font-medium"
              onPress={() => navigate('new')}
              aria-label="Create new user">
              New User
            </Button>
          </div>
        )}
      </div>
      <div>
        <Input
          placeholder={selected === 'users' ? 'Search users...' : 'Search roles...'}
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="max-w-xs"
          aria-label={selected === 'users' ? 'Search users' : 'Search roles'}
        />
      </div>
      {/* tabs  */}
      <div className="flex items-center justify-between">
        <UsersTabs
          selected={selected}
          setSelected={(tab: 'users' | 'roles') => {
            setSelected(tab);
            setCurrentPage(1); // Reset to first page when switching tabs
            setSearchTerm(''); // Clear search term when switching tabs
          }}
        />
        <div className="p-2 relative">
          <Filter
            className={`cursor-pointer ${hasActiveFilters ? 'text-blue-600 dark:text-blue-400' : 'text-[#474747] dark:text-gray-100'}`}
            size={24}
            onClick={onOpenFilter}
            aria-label="Open filters"
          />
          {hasActiveFilters && <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-600 rounded-full"></div>}
        </div>
      </div>
      {/* tables */}
      {selected === 'users' && (
        <UsersTable
          users={usersData?.moderators || []}
          currentUser={currentUser}
          isLoading={isLoading}
          totalItems={usersData?.meta?.count || 0}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      )}
      {selected === 'roles' && (
        <RolesTable
          roles={rolesData?.roles || []}
          currentUser={currentUser}
          isLoading={isLoadingRoles}
          totalItems={rolesData?.meta?.count || 0}
          currentPage={currentPage}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      )}
      {/* modals */}
      {isOpenAddRole && <NewRoleModal isOpen={isOpenAddRole} onOpenChange={onOpenChangeAddRole} onClose={onCloseAddRole} />}
      {isOpenFilter && (
        <UsersRolesFilter
          isOpen={isOpenFilter}
          onOpenChange={onOpenChangeFilter}
          onClose={onCloseFilter}
          onApplyFilters={handleApplyFilters}
          initialFilters={activeFilters}
        />
      )}
    </div>
  );
};
