export interface User {
  id: string;
  _id?: string;
  avatar: string;
  config: Record<string, any>;
  createdAt: string;
  devices: any;
  email: string;
  isWorkspaceAdmin: boolean;
  jobTitle: string[];
  name: { first: string; second?: string | ""; last: string };
  phone: Phone;
  role: string;
  updatedAt: string;
  workspace: string;
  administrator?: boolean;
  department?: string;
  emails: { email: "string"; _id: string }[];
}

export interface Phone {
  number: string;
  numbers: string[] | [];
  forwardingNumber: string;
  personal: string;
  status: string;
  lastCallTime: string;
}

export interface UpdatePhoneNumberParams {
  phoneNumber?: string;
  userId: string;
  forwardingNumber?: string | null;
  action?: "assign" | "revoke";
  keepForwardingNumber?: boolean;
}

export interface Role {
  _id: string;
  name: string;
  permissions: any[];
  workspace_id: string;
  __v: number;
}

export interface Position {
  _id: string;
  name: string;
  workspace: string;
  __v: number;
}
