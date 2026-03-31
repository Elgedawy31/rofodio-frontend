import { Project } from "./ProjectsKanban";
interface DepartmentColumn {
  title: string;
  order: number;
  badgeColor: string;
  isVisible: boolean;
  _id: string;
  projects: Project[];
}
interface DepartmentId {
  _id: string;
  workspaceId: string;
  name: string;
  membersIds: string[];
}

export interface DepartmentMember {
  name: {
    first: string;
    last: string;
  };
  _id: string;
  email: string;
}

export interface Department {
  _id: string;
  workspaceId: string;
  name: string;
  membersIds: DepartmentMember[];
  createdAt: string;
  updatedAt: string;
  __v: number;
}
export interface DepartmentsKanban {
  _id: string;
  type: string;
  departmentId: DepartmentId;
  columns: DepartmentColumn[];
}
