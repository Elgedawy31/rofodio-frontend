import { Tag } from "./tags.types";
import { Milestone } from "./milestone.type";
import { Accounting } from "./transaction.type";
import { FileMetadata } from "@/lib/actions/upload.actions";

import { Location } from "@/lib/actions/locations.actions";
import { TeamMember } from "./teamMember";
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
  teamMembers: TeamMember[];
  projectManager?: TeamMember;
  tags: Tag[];
  location: Location;
  createdAt: string;
  updatedAt: string;
  __v: number;
  milestone: Milestone;
  id: string;
  accounting?: Accounting;
  jobs: Job[];
  documents: FileMetadataWithId[];
}
