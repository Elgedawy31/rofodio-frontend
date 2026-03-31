export interface WorkspaceEmail {
  _id: string;
  id: string;
  email: string;
  isDefault: boolean;
}

export interface Workspace {
  _id: string;
  id: string;
  name: string;
  description: string;
  admin: string;
  members: string[];
  phoneNumbers: string[];
  domains: string[];
  createdAt: string;
  updatedAt: string;
  plan: string;
  emails: WorkspaceEmail[];
}

export type User = {
  id: string;
  email: string;
  password: string;
  role: "admin" | "super admin" | "employee";
  status: "active" | "inactive";
  name: {
    first: string;
    second: string;
    last: string;
  };
  image: string;
  fullName: string;
  token: string;
  tags: string[];
  permissions: string[];
  createdAt: string;
  updatedAt: string;
  active: boolean;
  flags: string[];
  department: { name: string; id: string };
  position: string[];
  address: {
    line1: string;
    line2: string;
    city: string;
    state: string;
    country: string;
    zipCode: number; // Use string if zip codes can have leading zeros
  };
  contacts: {
    phone: string;
    mobile: string;
    work: string;
  };
  workspace: string;
  workspaceData: Workspace;
};
