import type { Meta } from '@/shared/types';
import type { UserPermissions } from './permissions';

export type Role = {
  id: string;
  name: string;
  description: string;
  permissions: UserPermissions;
  createdAt: string;
  updatedAt: string;
  users: number;
  numberOfPermissions: number;
  loc: string;
  __v: number;
};

export type RolesResponse = {
  meta: Meta;
  roles: Role[];
};
