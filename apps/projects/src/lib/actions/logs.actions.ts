import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { BaseResponse, Pagination } from "@/types/response.types";

import { Task } from "@/types/task.type";
import { Project } from "@/types/project.type";
import Job from "@/types/job.type";

const { useGetQuery } = useApi();

const LOGS_QUERY_KEY = "/logs" as const;

export interface Log {
  _id: string;
  action: string;
  userId: {
    name: {
      first: string;
      last: string;
    };
    _id: string;
    email: string;
    fullName: string;
    id: string;
  };
  entityType: "Project" | "Job" | "Task";
  entityId: string;
  entity: Project | Job | Task;
  createdAt: string;
  updatedAt: string;
}

export interface LogsResponse extends BaseResponse<Log[]> {
  pagination: Pagination;
}

export const useLogs = ({
  entityId,
  entityType,
  projectId,
  jobId,
  page = 1,
  limit = 10,
}: {
  entityId?: string;
  entityType?: string;
  projectId?: string;
  jobId?: string;
  page?: number;
  limit?: number;
}) => {
  // const queryKey = `${LOGS_QUERY_KEY}?page=${page}&limit=${limit}&entityId=${entityId}`;
  const queryParams = new URLSearchParams();

  if (page) queryParams.set("page", String(page));
  if (limit) queryParams.set("limit", String(limit));
  if (entityId) queryParams.set("entityId", String(entityId));
  if (entityType) queryParams.set("entityType", String(entityType));
  if (projectId) queryParams.set("projectId", String(projectId));
  if (jobId) queryParams.set("jobId", String(jobId));

  const queryKey =
    queryParams.toString().length > 0
      ? `${LOGS_QUERY_KEY}?${queryParams.toString()}`
      : `${LOGS_QUERY_KEY}`;

  const { data, isPending, isError, error } = useGetQuery<LogsResponse>(
    queryKey,
    undefined,
    {
      placeholderData: keepPreviousData,
    }
  );

  return { data, isPending, isError, error };
};
