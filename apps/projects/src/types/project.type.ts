import { TeamMember } from "@/lib/actions/teamMember.actions";
import { Tag } from "./tags.types";
import { Milestone } from "./milestone.type";
import { Accounting } from "./transaction.type";
import { FileMetadata } from "@/lib/actions/upload.actions";
// import { Job } from "@/lib/actions/jobs.actions";
import { Location } from "@/lib/actions/locations.actions";
import Job from "./job.type";

interface Address {
  street?: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  line1?: string;
  line2?: string;
}
interface FileMetadataWithId extends FileMetadata {
  _id?: string;
}
export interface Project {
  address: Address;
  _id: string;
  name: string;
  description: string;
  type: string;
  totalArea: number;
  budget: number;
  startDate: string;
  estimatedEndDate: string;
  //   documents: any[];
  teamMembers: TeamMember[];
  projectManager?: TeamMember;
  tags: Tag[];
  location: Location;
  contact: string;
  // jobs: Job[];
  tasks: any[];
  // notes: any[];
  // communications?: any[];
  // warranty: any[];
  // createdBy: User | null;
  // updatedBy: User | null;
  createdAt: string;
  updatedAt: string;
  __v: number;
  milestone: Milestone;
  id: string;
  accounting?: Accounting;
  //   accounting: Accounting;
  jobs: Job[];
  documents: FileMetadataWithId[];
  flowCharts: FileMetadataWithId[];
}
