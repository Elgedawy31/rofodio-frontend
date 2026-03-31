export interface PhoneCapabilities {
  voice: boolean;
  SMS: boolean;
  MMS: boolean;
}

export interface AssignedUser {
  id: string;
  name: {
    first: string;
    last: string;
  };
  email: string;
}

export interface SystemNumber {
  friendlyName: string;
  phoneNumber: string;
  capabilities: PhoneCapabilities;
  isAssigned: boolean;
  assignedTo: AssignedUser | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface SystemNumbersResponse {
  systemNumbers: SystemNumber[];
  pagination: Pagination;
}

export interface UserPhone {
  number: string | null;
  numbers: string[] | [];
  forwardingNumber: string | null;
  status: string;
  lastCallTime: string | null;
}

export interface WorkspaceMember {
  id: string;
  email: string;
  name: { first: string; last: string };
  role: string;
  avatar: string | null;
  config: Record<string, any>;
  devices: any[];
  phone: UserPhone;
  workspace: string;
  isWorkspaceAdmin: boolean;
}

export interface WorkspacePhoneNumber {
  id: string;
  phoneNumber: string;
  friendlyName: string;
  capabilities: PhoneCapabilities;
}

export interface Workspace {
  id: string;
  name: string;
  description: string;
  phoneNumbers: WorkspacePhoneNumber[];
  admin: WorkspaceMember;
  members: WorkspaceMember[];
  domains: string[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceStatistics {
  memberCount: number;
  phoneNumberCount: number;
}
