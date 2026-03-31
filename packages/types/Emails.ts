export interface UserData {
  email?: string;
  role?: string;
  name?: string;
}

export interface EmailUser {
  id: string;
  email: string;
  DiskUsage: string;
  numberofEmails: number;
  status?: string;
}

export interface AuthUser {
  id: string;
  workspace: string;
  [key: string]: any;
}

// export interface Workspace {
//   id: string;
//   name: string;
//   domains: string[];
//   [key: string]: any;
// }

export interface Attachment {
  filename: string;
  content: string;
  contentType: string;
  size: number;
  encoding?: string;
  contentDisposition?: string;
  contentId?: string;
  cid?: string;
}

export interface EmailData {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  html: string;
  text: string;
  attachments: Attachment[];
  trackingId: string;
}

export interface EmailFormData {
  to: string;
  cc: string;
  bcc: string;
  subject: string;
  message: string;
  title?: string;
}

// export interface User {
//   id: string;
//   email: string;
//   DiskUsage: string;
//   numberofEmails: number;
//   status?: string;
// }

export interface Filters {
  searchTerm: string;
  status: string;
}

export interface ListWorkspaceEmailsResponse {
  DiskUsage: string;
  duration: string;
  email: string;
  id: number;
  numberofEmails: number;
  status?: string;
}

export interface Email {
  attachments: Attachment[]; // Assuming attachments are an array of URLs or filenames
  cc: string;
  date: string; // ISO date format
  flags: Record<string, unknown>; // Empty object, can be adjusted if flags structure is known
  from: string;
  html: string;
  seen: boolean;
  seqno: number;
  subject: string;
  text: string;
  to: string;
  uid: number;
}
