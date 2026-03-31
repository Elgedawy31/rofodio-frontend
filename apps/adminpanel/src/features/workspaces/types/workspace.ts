export interface WorkspaceAdmin {
  fullName: string;
  email: string;
  password: string;
  phoneNumber: string;
  country: string;
  city: string;
}

export interface WorkspaceMember {
  name: {
    first: string;
    last: string;
  };
  _id: string;
  isWorkspaceAdmin: boolean;
  email: string;
  workspace: string;
  role: string;
  fullName: string;
  avatarUrl: string;
  id: string;
}

export interface WorkspaceEmail {
  email: string;
  encryptedPassword: string;
  iv: string;
  isDefault: boolean;
  _id: string;
  id: string;
}

export interface Plan {
  config: {
    modules: {
      [key: string]: {
        limits?: Record<string, number>;
        features?: Record<string, boolean>;
      };
    };
    global: {
      limits: Record<string, number>;
    };
  };
  pricing: {
    trial: {
      duration: number;
      durationUnit: string;
    };
    paymentType: string;
    paymentFrequency: Array<{
      durationUnit: string;
      price: number;
      interval: number;
    }>;
  };
  _id: string;
  name: string;
  description: string;
  modules: string[];
  isActive: boolean;
  status: string;
  planType: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  postalCode: string;
  state?: string;
  city: string;
  country: string;
  phoneNumber?: string;
  workspaceAdmin?: WorkspaceAdmin;
  admin?: {
    name: {
      first: string;
      last: string;
    };
    _id: string;
    isWorkspaceAdmin: boolean;
    email: string;
    workspace: string;
    fullName: string;
    avatarUrl: string;
    id: string;
  };
  members?: WorkspaceMember[];
  emails?: WorkspaceEmail[];
  domains: string[];
  createdAt: string;
  password: string;
  updatedAt: string;
  isActive: boolean;
  plan?: Plan;
  logo: string;
  billing?: {
    frequency: {
      durationUnit: string;
      price: number;
      interval: number;
      stripePriceId: string;
    };
  };
}

export interface Meta {
  count: number;
  limit: number;
  page: number;
  totalPages: number;
  activeCount?: number;
  inactiveCount?: number;
}

export type WorkspaceListResponse = {
  meta: Meta;
  workspaces: Workspace[];
};
