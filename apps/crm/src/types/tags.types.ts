import { type z } from "zod";
import { type tagSchema } from "../lib/schemas/tag.schema";
import { Procedure } from "./procedure.types";

export type TagSchema = z.infer<typeof tagSchema>;

export interface Tag {
  _id: string;
  id: string; // For UniTable compatibility
  name: string;
  category: {
    id: string;
    name: string;
  };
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
  message: string;
  status: number;
  error: boolean;
  pagination: {
    currentPage: number;
    limit: number;
    totalDocs: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  data: Tag[];
}
