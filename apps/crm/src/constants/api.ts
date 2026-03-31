/**
 * API URL for backend requests
 */
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";

/**
 * Default headers for API requests
 */
export const DEFAULT_HEADERS = {
  "Content-Type": "application/json",
};

/**
 * API endpoints
 */
export const API_ENDPOINTS = {
  // Auth
  LOGIN: "/auth/login",
  REGISTER: "/auth/register",
  LOGOUT: "/auth/logout",

  // Procedures
  PROCEDURES: "/procedures",
  PROCEDURE: (id: string) => `/procedures/${id}`,

  // Contacts
  CONTACTS: "/contacts",
  CONTACT: (id: string) => `/contacts/${id}`,
  SEARCH_CONTACTS: "/contacts/search",

  // Projects
  PROJECTS: "/projects",
  PROJECT: (id: string) => `/projects/${id}`,
  SEARCH_PROJECTS: "/projects/search",

  // Tasks
  TASKS: "/tasks",
  TASK: (id: string) => `/tasks/${id}`,

  // Team Members
  TEAM_MEMBERS: "/team-members",
  TEAM_MEMBER: (id: string) => `/team-members/${id}`,

  // Tags
  TAGS: "/tags",
  TAG: (id: string) => `/tags/${id}`,

  // Categories
  CATEGORIES: "/categories",
  CATEGORY: (id: string) => `/categories/${id}`,

  // Locations
  LOCATIONS: "/locations",
  LOCATION: (id: string) => `/locations/${id}`,

  // Jobs
  JOBS: "/jobs",
  JOB: (id: string) => `/jobs/${id}`,

  // Milestones
  MILESTONES: "/milestones",
  MILESTONE: (id: string) => `/milestones/${id}`,

  // Notes
  NOTES: "/notes",
  NOTE: (id: string) => `/notes/${id}`,

  // Upload
  UPLOAD_DOCUMENT: "/upload/document",
  UPLOAD_DOCUMENT_BULK: "/upload/document/bulk",
  UPLOAD_MEDIA: "/upload/media",
  UPLOAD_MEDIA_BULK: "/upload/media/bulk",
};
