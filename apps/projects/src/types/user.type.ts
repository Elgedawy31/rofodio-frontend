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
  department: string[];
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
  administrator:boolean
};
