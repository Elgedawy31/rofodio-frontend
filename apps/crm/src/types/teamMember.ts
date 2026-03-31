export interface MemberNote {
  writer: {
    name: {
      first: string;
      last: string;
    };
    _id: string;
    fullName: string;
    id: string;
  };
  note: string;
  _id: string;
  createdAt: string;
  updatedAt: string;
}
export interface TeamMember {
  _id: string;
  position: string;
  startDate?: string;
  estimatedEndDate?: string;
  accessLevel: "standard_access" | "admin_access" | "limited_access";
  responsibilities: ("planing" | "management" | "resource" | "reporting")[];
  user: {
    name: {
      first: string;
      last: string;
    };
    _id: string;
    fullName: string;
    id: string;
  };
  projectId?: string;
  createdAt: string;
  updatedAt: string;
  notes: MemberNote[];
}
