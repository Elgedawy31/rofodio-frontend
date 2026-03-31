import { Project } from "./ProjectsKanban";

// export interface FlowChartItem {
//   _id: string;
//   file: string;
// }

// export interface NoteItem {
//   _id: string;
//   file: string;
//   isViewed: boolean;
// }

export interface Owner {
  type: string;
  id: string;
}

export interface SubTask {
  title: string;
  completed: boolean;
  archived: boolean;
  _id: string;
}

export interface Notice {
  _id: string;
  user: string;
  content: string;
  attachments: string[];
  created_at: string;
}

interface User {
  id: string;
  name: { first: string; last: string };
  email: string;
  avatar: string | null;
}
export interface Task {
  _id: string;
  title: string;
  description: string;
  type: "personal" | "team" | "project" | "work";
  assignedTo: User[];
  status: "Pending" | "In Progress" | "On Review" | "Completed";
  statusOrder: number;
  priority: number;
  startDate: string | null;
  deadline: string | null;
  createdBy: User;
  archived: boolean;
  attachments: string[];
  notices: Notice[];
  subTasks: SubTask[];
  isSubtask?: boolean;
  //   flowChart: FlowChartItem[];
  //   Notes: NoteItem[];
  projectName?: string;
  createdAt: string;
  updatedAt: string;
  projectId: string;
  isAssignedToCurrentUser: boolean;
  columnBadgeColor?: string;
}

export interface TasksKanbanColumn {
  title: string;
  order: number;
  badgeColor: string;
  isVisible: boolean;
  _id: string;
  tasks: Task[];
  projects?: Project[];
}

export interface Metadata {
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface TasksKanban {
  _id: string;
  type: string;
  owner: Owner;
  isPersonal: boolean;
  columns: TasksKanbanColumn[];
  metadata: Metadata;
}
