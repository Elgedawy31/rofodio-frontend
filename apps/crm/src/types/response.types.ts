export interface BaseResponse<T> {
  message: string;
  status: number;
  error: boolean;
  pagination: Pagination | null;
  data: T;
}

export interface Pagination {
  currentPage: number;
  limit: number;
  totalDocs: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}
