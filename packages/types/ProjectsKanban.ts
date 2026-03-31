import { Channel } from "./Messages";
import { Task } from "./TasksKanban";

export interface Name {
  first: string;
  last: string;
}

export interface UserInfo {
  _id: string;
  email: string;
  name: { first: string; last: string };
  avatar?: string | null;
}

export interface FlowChartItem {
  _id: string;
  file: string;
}

export interface NoteItem {
  _id: string;
  file: string;
  isViewed: boolean;
}

interface Notice {
  user: string;
  content: string;
  attachments: string[];
  createdAt: any;
}

export interface Project {
  _id: string;
  id?: string;
  title?: string;
  name?: string;
  description: string;
  status: string;
  progress: number;
  startDate: string;
  deadline: string;
  team: UserInfo[];
  createdBy: UserInfo;
  attachments: string[];
  flowChart: FlowChartItem[];
  Notes: NoteItem[];
  notices: Notice[];
  archived: boolean;
  archivedAt: string | null;
  archiveMethod: any;
  createdAt: string;
  updatedAt: string | null;
  channel: Channel[];
  tasks: Task[];
  logo?: string;
  departmentMappings: any[];
}

export interface KanbanOwner {
  type: string;
  id: string;
}

export interface KanbanBoardMetadata {
  createdAt: string;
  updatedAt: string;
  version: number;
}

export interface TeamMember {
  _id: string;
  name: { first: string; last: string };
  email: string;
  avatar: string;
}

export interface CreatedBy {
  _id: string;
  name: { first: string; last: string };
  email: string;
}

export interface KanbanColumn {
  _id: string;
  title: string;
  order: number;
  badgeColor: string;
  isVisible: true;
  projects: Project[];
  tasks: Task[];
}

export interface ProjectsKanban {
  _id: string;
  type: string;
  owner: KanbanOwner;
  isPersonal: boolean;
  columns: KanbanColumn[];
  metadata: KanbanBoardMetadata;
}
