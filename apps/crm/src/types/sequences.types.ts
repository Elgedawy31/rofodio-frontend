import { BaseResponse } from "./response.types";

export interface SequenceAction {
  _id: string;
  order: number;
  completed: boolean;
  success: {
    state: boolean | null;
    message: string | null;
  };
  command: string;
  metadata: Record<string, unknown>;
}

type ContactName = { title?: string; first: string; last?: string };
type ProjectName = string;
type JobName = undefined;

interface BaseEntity {
  _id: string;
  email?: string;
  phone?: string;
}

interface ContactEntity extends BaseEntity {
  name: ContactName;
}

interface ProjectEntity extends BaseEntity {
  name: ProjectName;
}

interface JobEntity extends BaseEntity {
  title: JobName;
}

type EntityRefMap =
  | { entityRef: "Contact"; entity: ContactEntity }
  | { entityRef: "Project"; entity: ProjectEntity }
  | { entityRef: "Job"; entity: JobEntity };
type SequenceBase = {
  _id: string;
  id: string;
  workspace: string;
  trigger: {
    _id: string;
    name: string;
    color: string;
    description?: string;
  };
  triggerRef: "Tag" | "Status";
  procedure: {
    _id: string;
    name: string;
    description: string;
    actions?: Array<{
      order: number;
      command: string;
      metadata: Record<string, unknown>;
    }>;
  };
  actions: SequenceAction[];
  createdAt: string;
  updatedAt: string;
};

export type Sequence = EntityRefMap & SequenceBase;

export type SequenceResponse = BaseResponse<Sequence>;
export type SequencesResponse = BaseResponse<Sequence[]>;

// Query parameters for sequences API
export interface SequencesQueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  fields?: string;
  workspace?: string;
  entityRef?: "Contact" | "Project" | "Job";
  triggerRef?: "Tag" | "Status";
}
