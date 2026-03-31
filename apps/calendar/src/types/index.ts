// Common types used throughout the application

// Re-export types from other files
export * from '../hooks/calendarHooks/useCalendarState';

// Define additional types
export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role?: string;
  [key: string]: any;
}

export interface Project {
  id: string;
  title: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  status?: string;
  members?: User[];
  [key: string]: any;
}

export interface File {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedBy?: User;
  uploadedAt?: string;
  [key: string]: any;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
  [key: string]: any;
}

// Redux related types
export interface ReduxAction<T = any> {
  type: string;
  payload?: T;
}

// API related types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
