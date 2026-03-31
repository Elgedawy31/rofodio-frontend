import { TeamMember } from "@/lib/actions/teamMember.actions";
import { Milestone } from "./milestone.type";
import { Tag } from "./tags.types";
import { Accounting } from "./transaction.type";

export default interface Job {
  _id: string;
  title: string;
  description: string;
  startDate: string;
  estimatedEndDate: string;
  kanbanTemplateId?: string;
  budget: number | string;
  project: string;
  documents: any[];
  tags: Tag[];
  teamMembers: TeamMember[];
  teamManager: TeamMember | string;
  tasks: any[];
  milestone: Milestone;
  warranty: any[];
  createdBy: {
    name: {
      first: string;
      last: string;
    };
    _id: string;
    email: string;
    fullName: string;
    id: string;
  };
  updatedBy: {
    name: {
      first: string;
      last: string;
    };
    _id: string;
    email: string;
    fullName: string;
    id: string;
  };
  media: any[];
  createdAt: string;
  updatedAt: string;
  taskCount: number;
  accounting?: Accounting;
}
