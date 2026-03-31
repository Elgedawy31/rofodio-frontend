import { type z } from "zod";
import { CategoryScheme } from "../lib/schemas/category.schema";
import { type Procedure } from "./procedure.types";

export type CategoryScheme = z.infer<typeof CategoryScheme>;

export interface Category {
  _id: string;
  id: string; // For UniTable compatibility
  name: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
}

export interface CategoryInput {
  name: string;
  description?: string;
}

// The response is the Category object directly
export type CategoryResponse = { data: Category };

export interface CategoriesResponse {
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
  data: Category[];
}
