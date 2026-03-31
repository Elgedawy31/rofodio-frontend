import { type UseInfiniteQueryOptions } from "@tanstack/react-query";
import { handleApiError } from "./react-query";

export interface PageParams {
  page?: number;
  limit?: number;
  [key: string]: unknown;
}

export interface PageData<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

type BaseInfiniteQueryOptions<T> = UseInfiniteQueryOptions<
  PageData<T>,
  Error,
  T[],
  PageData<T>,
  (string | number | Record<string, unknown>)[],
  number
>;

export type InfiniteQueryOptions<T> = Omit<
  BaseInfiniteQueryOptions<T>,
  "queryKey" | "queryFn" | "initialPageParam" | "getNextPageParam" | "getPreviousPageParam"
>;

export function createInfiniteQuery<T>(
  queryFn: (params: PageParams) => Promise<PageData<T>>,
  options?: InfiniteQueryOptions<T>
) {
  return {
    queryFn: async ({ pageParam = 1 }) => {
      try {
        return await queryFn({ page: pageParam, limit: 10 });
      } catch (error) {
        throw new Error(handleApiError(error));
      }
    },
    getNextPageParam: (lastPage: PageData<T>) => {
      if (!lastPage.hasMore) return undefined;
      return lastPage.page + 1;
    },
    getPreviousPageParam: (firstPage: PageData<T>) => {
      if (firstPage.page <= 1) return undefined;
      return firstPage.page - 1;
    },
    initialPageParam: 1,
    ...options,
  };
}

export function getInfiniteData<T>(pages?: PageData<T>[]) {
  if (!pages) return [];
  return pages.flatMap((page) => page.data);
}
