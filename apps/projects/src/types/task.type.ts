import { TeamMember } from "@/lib/actions/teamMember.actions";
import Job from "./job.type";
import { Project } from "./project.type";
import { Tag } from "./tags.types";

interface Task {
  _id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  priority: "low" | "medium" | "high";
  status: "cancelled" | "pending" | "inProgress" | "completed" | "onHold";
  job: Job | null;
  project: Project;
  tags: Tag[];
  teamMembers: TeamMember[];
  createdBy: unknown;
  updatedBy: unknown;
  createdAt: string;
  updatedAt: string;
  completedAt: null;
  kanbanColumn: string;
  notes: TaskNote[];
  id: string;
  order?: number; // Optional order field for Kanban board
  columnId?: string; // Column ID for Kanban board
}

interface TaskNote {
  _id: string;
  writer: string;
  note: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
}

export type { Task, TaskNote };
