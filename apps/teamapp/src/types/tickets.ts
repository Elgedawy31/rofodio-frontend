export interface CreateTicket {
  title: string;
  description: string;
  workspaceId: string;
  priority?: string;
  status?: string;
  media?: { name: string }[];
}

export interface TicketWorkspace {
  id: string;
  name: string;
}

export interface Media {
  url: string;
}

export interface TicketCreatedBy {
  id: string;
  name: {
    first: string;
    last: string;
  };
  fullName: string;
  email: string;
  avatar: string;
}

export interface CommentUser {
  name: {
    first: string;
    last: string;
  };
  _id: string;
  email: string;
  fullName: string;
  avatar: string;
  id: string;
}

export interface TicketComment {
  _id: string;
  id?: string;
  user: CommentUser;
  userModel?: string;
  comment: string;
  media: Media[];
  createdAt: string;
}

export interface CreateComment {
  media: string;
  comment: string;
}

export interface SupportTicket {
  id: string;
  title: string;
  description: string;
  workspaceId: TicketWorkspace;
  createdBy: TicketCreatedBy;
  priority: string;
  status: string;
  media: Media[];
  commentCount: number;
  comments: TicketComment[];
  createdAt: string;
  updatedAt: string;
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  pages: number;
  pending: number;
  completed: number;
  inProgress: number;
}

export interface SupportTicketListResponse {
  pagination: PaginationInfo;
  tickets: SupportTicket[];
}

export interface UseTicketsParams {
  page?: number;
  limit?: number;
  search?: string;
  sort?: string;
  status?: "open" | "in-progress" | "resolved" | "closed";
  priority?: "low" | "medium" | "high" | "urgent";
  workspaceId: string | undefined;
}
