import type { Meta } from '@/shared/types';
import type { Role } from './role';

export type User = {
  id: string;
  name: {
    first: string;
    last: string;
  };
  email: string;
  status: 'active' | 'inactive' | 'suspend' | 'banned';
  role: string;
  avatar: string;
};

export type ModeratorInfo = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  status: 'active' | 'suspend';
  role: Role;
  avatar: string;
  country: string;
  city: string;
  postalCode: string;
  createdAt: string;
  updatedAt: string;
  intial: boolean;
  __v: number;
};

export type Moderator = {
  moderator: ModeratorInfo;
  token: string;
};

export type UsersResponse = {
  meta: Meta;
  moderators: ModeratorInfo[];
};
