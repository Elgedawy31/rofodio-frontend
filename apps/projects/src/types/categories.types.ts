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
export type CategoryResponse = Category;

export interface CategoriesResponse {
  success: boolean;
  data: Category[];
  message?: string;
  currentPage: number;
  totalPages: number;
  totalCategories: number;
  CategoriesCount: number;
}