export interface NotificationData {
  title?: string;
  name?: string;
  message?: string;
  content?: string;
  description?: string;
  status?: string;
  priority?: number;
  startTime?: string | Date;
  endTime?: string | Date;
  deadline?: string | Date;
  startDate?: string | Date;
  type?: string;
  projectName?: string;
  taskTitle?: string;
  itemsCount?: number;
  archiveMethod?: string;
  updatedInfo?: {
    title?: string;
    startTime?: string | Date;
    endTime?: string | Date;
    requesterName?: string;
    requesterEmail?: string;
  };
  requesterInfo?: {
    name?: string;
    email?: string;
  };
  appointmentInfo?: {
    startTime?: string | Date;
    endTime?: string | Date;
    title?: string;
  };
  sender?: {
    name: {
      first: string;
      last: string;
    };
  };
  data?: {
    name?: string;
    status?: string;
    startDate?: string | Date;
    deadline?: string | Date;
    team?: any[];
    description?: string;
  };
  attachments?: any[];
  [key: string]: any;
}

export interface NotificationInterface {
  _id?: string;
  id?: string;
  type: string;
  data: NotificationData;
  createdAt: string | Date;
  [key: string]: any;
}

export interface NotificationContent {
  title?: string;
  description?: string;
  additionalInfo?: string;
  datetime?: {
    date: string;
    timeRange?: string;
  } | null;
  metadata?: Record<string, any>;
  [key: string]: any;
}

export type FilterType =
  | "all"
  | "channel"
  | "project"
  | "task"
  | "message"
  | "appointment"
  | "email";
