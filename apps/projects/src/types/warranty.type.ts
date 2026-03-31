import Job from "./job.type";
import { Project } from "./project.type";
import { Tag } from "./tags.types";

export interface Warranty {
  _id: string;
  title: string;
  job: Job | string;
  project: Project;
  provider: string;
  status: "active" | "expired" | "cancelled";
  tags: Tag[]; // Assuming tags can be any type
  note: string;
  documents: any[]; // Assuming documents can be any type
  startDate: string;
  endDate: string;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  id: string;
}

export interface WarrantyInput {
  title: string;
  provider: string;
  status: string;
  job: string;
  startDate: string;
  endDate: string;
  documents?: any[] | string[];
  note?: string;
  project?: string;
}