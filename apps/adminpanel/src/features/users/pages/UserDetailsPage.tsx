import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Contact, Lock, Pencil } from 'lucide-react';
import { BreadcrumbItem, Breadcrumbs, Button } from '@heroui/react';

import CardContainer from '@rofodio/ui/card-container';

import SectionHead from '@/shared/ui/SectionHead';
import { LoadingSpinner } from '@/shared/ui/LoadingSpinner';
import { PersonalInfoForm, RolePermissionsSection } from '../components';
import { PasswordForm } from '../components';
import { UserHeader } from '../components';
import { useCurrentUser } from '@/features/auth/hooks';
import { useGetUserById } from '../hooks';

const UserDetailsPage = () => {
  const { userId: id } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [editingSection, setEditingSection] = useState<'personal' | 'password' | 'permissions' | null>(null);

  const { data: user, isLoading } = useGetUserById({ id: id || '', enabled: !!id });

  const { data: currentUser } = useCurrentUser({});
  const hasPermissions = currentUser?.role?.permissions?.users?.update && user?.id !== currentUser?.id && !user?.intial;
  const isSuperAdmin = user?.id === currentUser?.id && user?.intial;

  // Prepare initial data based on user data
  const personalInfoData = user
    ? (() => {
        return {
          firstName: user?.firstName || '',
          lastName: user?.lastName || '',
          role: user?.role,
          email: user?.email,
          phone: user?.phone || '',
          country: user?.country,
          city: user?.city,
          postalCode: user?.postalCode,
        };
      })()
    : {
        firstName: '',
        lastName: '',
        role: '',
        email: '',
        phone: '',
        country: '',
        city: '',
        postalCode: '',
      };

  // Mock password data - in real app, memorable phrase would come from user data
  const passwordData = {
    password: '',
    memorablePhrase: user ? `${user.firstName} memorable phrase` : 'Nouran Khaled Abdelwahab',
  };

  const handleSuccess = () => {
    setEditingSection(null);
  };

  const handleCancel = () => {
    setEditingSection(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">User not found</h2>
          <Button onPress={() => navigate('/users')} className="mt-4" aria-label="Go back to users list">
            Back to Users
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <Breadcrumbs>
        <BreadcrumbItem onPress={() => navigate('/users')}>Users & Roles</BreadcrumbItem>
        <BreadcrumbItem>User Details</BreadcrumbItem>
      </Breadcrumbs>
      <UserHeader user={user} currentUser={currentUser} />
      {/* Personal Information Section */}
      <CardContainer className="space-y-6">
        <div className="flex items-center justify-between">
          <SectionHead title="Personal Information" icon={Contact} iconSize={24} titleClassName="text-lg" />
          {editingSection !== 'personal' && (hasPermissions || isSuperAdmin) && (
            <Button
              endContent={<Pencil size={16} />}
              onPress={() => setEditingSection('personal')}
              className="h-12 px-4 bg-[#170F2D] text-[#FDFDFD] font-semibold leading-[32px]"
              aria-label="Edit personal information">
              Edit
            </Button>
          )}
        </div>

        <PersonalInfoForm
          initialData={personalInfoData}
          userId={id || ''}
          onSuccess={handleSuccess}
          onCancel={handleCancel}
          isEditing={editingSection === 'personal' && (!!hasPermissions || !!isSuperAdmin)}
        />
      </CardContainer>

      {/* Password Section */}
      <CardContainer className="space-y-6">
        <div className="flex items-center justify-between">
          <SectionHead title="Password" icon={Lock} iconSize={24} titleClassName="text-lg" />
          {editingSection !== 'password' && (hasPermissions || isSuperAdmin) && (
            <Button
              endContent={<Pencil size={16} />}
              onPress={() => setEditingSection('password')}
              className="h-12 px-4 bg-[#170F2D] text-[#FDFDFD] font-semibold leading-[32px]"
              aria-label="Edit password">
              Edit
            </Button>
          )}
        </div>

        <PasswordForm
          initialData={passwordData}
          userId={id || ''}
          onSuccess={handleSuccess}
          onCancel={handleCancel}
          isEditing={editingSection === 'password' && (!!hasPermissions || !!isSuperAdmin)}
        />
      </CardContainer>

      {/* Permissions Section */}
      <RolePermissionsSection permissions={user?.role?.permissions} forRole={false} />
    </div>
  );
};

export default UserDetailsPage;
