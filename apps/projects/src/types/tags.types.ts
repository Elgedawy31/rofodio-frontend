import { type z } from "zod";
import { type tagSchema } from "../lib/schemas/tag.schema";
import { type Procedure } from "./procedure.types";

export type TagSchema = z.infer<typeof tagSchema>;

export interface Tag {
  _id: string;
  id: string;
  name: string;
  category: string;
  description?: string;
  bgColor: string;
  color: string;
  icon: string;
  procedure: string | Procedure | null;
  removeProcedure: string | Procedure | null;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
}

export interface TagInput {
  name: string;
  category: string;
  description?: string;
  bgColor?: string;
  color?: string;
  icon?: string;
  procedure?: string | null;
  removeProcedure?: string | null;
}

// The response is the tag object directly
export type TagResponse = Tag;

export interface TagsResponse {
  success: boolean;
  data: Tag[];
  message?: string;
  currentPage: number;
  totalPages: number;
  totalTags: number;
  tagsCount: number;
}

export interface SaveFlowchartModalProps {
  selectedProject: { value: string; label: string } | null;
  setSelectedProject: (project: { value: string; label: string } | null) => void;
  selectedTask: string | null;
  setSelectedTask: (task: string) => void;
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  setConfirmSelectProject: (confirm: boolean) => void;
  setConfirmSelectTask: (confirm: boolean) => void;
  flowchartFileName: string;
  setFlowchartFileName: (name: string) => void;
  projectId?: string;
  taskId?: string;
  taskTypeFlow: string;
  setTaskTypeFlow: (type: string) => void;
  isLoading: boolean;
}

export interface FlowchartFormData {
  title: string;
  description: string;
  project: string;
  tags: string[];
}

export interface ErrorState {
  title: string;
  description: string;
  project: string;
  tags: string;
}
