import { z } from "zod";

export type ChatTypes = "dm" | "channel" | "group";

export interface FlowChartItem {
  _id: string;
  file: string;
}

interface Notice {
  _id: string;
  user: string;
  content: string;
  attachments: string[];
  created_at: string;
}
export interface UserInfo {
  _id: string;
  email: string;
  name: { first: string; last: string };
  avatar?: string | null;
}
export interface NoteItem {
  _id: string;
  file: string;
  isViewed: boolean;
}
export interface Channel {
  _id: string;
  name: string;
  projectId: Project;
  type: "channel";
  createdAt: string;
  updatedAt: string;
  archived: boolean;
  createdBy: Member;
  members: Member[];
  files: any[]; // If you have a specific file structure, replace `any` with that type
  photo: string | null;
}

export interface Member extends Omit<User, "name"> {
  name: string;
}
export interface Project {
  _id: string;
  title?: string;
  name?: string;
  description: string;
  status: string;
  progress: number;
  startDate: string;
  deadline: string;
  team: UserInfo[];
  createdBy: UserInfo;
  attachments: string[];
  flowChart: FlowChartItem[];
  Notes: NoteItem[];
  notices: Notice[];
  archived: boolean;
  archivedAt: string | null;
  archiveMethod: any;
  createdAt: string;
  updatedAt: string | null;
  channel: Channel[];
  tasks: Task[];
  logo?: string;
  departmentMappings: any[];
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  type: "personal" | "team" | "project" | "work";
  assignedTo: User[];
  status: "Pending" | "In Progress" | "On Review" | "Completed";
  statusOrder: number;
  priority: number;
  startDate: string | null;
  deadline: string | null;
  createdBy: User;
  archived: boolean;
  attachments: string[];
  notices: Notice[];
  subTasks: SubTask[];
  isSubtask?: boolean;
  flowChart: FlowChartItem[];
  Notes: NoteItem[];
  projectName?: string;
  createdAt: string;
  updatedAt: string;
  projectId: string;
  isAssignedToCurrentUser: boolean;
  columnBadgeColor?: string;
}

export interface SubTask {
  title: string;
  completed: boolean;
  archived: boolean;
  _id: string;
}
export interface UpdatePhoneNumberParams {
  phoneNumber?: string;
  userId: string;
  forwardingNumber?: string | null;
  action?: "assign" | "revoke";
  keepForwardingNumber?: boolean;
}

export interface User {
  id: string;
  _id?: string;
  avatar: string;
  config: Record<string, any>;
  createdAt: string;
  devices: any;
  email: string;
  isWorkspaceAdmin: boolean;
  jobTitle: string[];
  name: { first: string; second?: string | ""; last: string };
  phone: Phone;
  role: "admin" | "user";
  updatedAt: string;
  workspace: string;
}

export interface Phone {
  number: string;
  numbers: string[] | [];
  forwardingNumber: string;
  personal: string;
  status: string;
  lastCallTime: string;
}

export interface ChatInfo extends Partial<User> {
  fullyLoaded: boolean;
  lastLoadedPage: number;
  members?: string[];
}

export interface LoadInfo {
  lastLoadedPage: number;
  fullyLoaded: boolean;
}
export interface ChatLoadInfo {
  channel: { [key: string]: LoadInfo };
  group: { [key: string]: LoadInfo };
  dm: { [key: string]: LoadInfo };
}

export interface Messages {
  channel: { [key: string]: ChatMessages };
  group: { [key: string]: ChatMessages };
  dm: { [key: string]: ChatMessages };
}

export interface MessagesPagination {
  currentPage: number;
  messagesPerPage: number;
  totalMessages: number;
  totalPages: number;
}

export interface ChatMessages {
  messages: Message[];
  pinnedMessages: Message[];
  isLoading: boolean;
  error: string | null;
  pagination: MessagesPagination | object;
  reachedEnd?: boolean;
  sending?: boolean;
}

export interface Sender {
  avatar: string;
  name: { first: string; second: string | ""; last: string };
  email: string;
  _id?: string;
  id?: string;
}

export interface ForwardFrom {
  avatar: string;
  name: { first: string; second: string | ""; last: string };
  email: string;
  _id?: string;
  id?: string;
}

export interface PinnedMessage {
  pinnedUntil: string;
  message: Message;
  _id?: string;
  id?: string;
}

export interface Receiver {
  receivedAt: string;
  userId: string;
  _id?: string;
}

export interface Message {
  attachments: string[];
  channelId: string | null;
  content: string;
  forwadingFrom: ForwardFrom | null;
  groupId: string | null;
  id: string;
  _id?: string;
  received: Receiver[];
  receiverId: string;
  relatedTo: string | null; //
  relatedToModal: string | null; //
  replyTo: any; //
  forwardedFrom: any;
  roomid: string;
  seen: { userId: string; seenAt: string }[];
  seenBy: { userId: string; seenAt: string }[];
  senderId: Sender;
  special: boolean;
  timestamp: string;
  type: ChatTypes;
  pinned: PinnedMessage[];
}

export interface BackdropClickEvent {
  target: EventTarget;
  currentTarget: EventTarget;
}

export interface Contact {
  id: string;
  title?: string;
  groupType?: string;
  firstName: string;
  lastName: string;
  name: string;
  phoneNumber: string;
  email: string;
  tags: string[];
  avatar: string;
  notes: any[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  scheduledMessages: {
    id: string;
    sendAt: string;
    sender: {
      id: string;
      name: string;
      phoneNumber: string | null;
    };
  }[];
  callHistory: any[];
}
export interface AccessDenied {
  reason: string;
  description: string;
}

// temp for productivity
export const stepStyleSchema = z.object({
  icon: z.string(),
  bgColor: z.string().min(1, "Background color is required"),
  color: z.string().min(1, "Font color is required"),
});

export const stepSchema = z.object({
  id: z.number().optional(),
  order: z.number(),
  label: z.string().min(1, "Label is required"),
  shortName: z.string().optional(),
  style: stepStyleSchema,
  optional: z.boolean().optional(),
  completed: z.boolean().optional(),
  date: z.string().optional(),
  flagToAdd: z.string().optional(),
  flagToRemove: z.string().optional(),
  tagToAdd: z.string().optional(),
  tagToRemove: z.string().optional(),
  image: z
    .object({
      url: z.string().optional(),
      name: z.string().optional(),
      size: z.number().optional(),
    })
    .optional(),
  activeView: z.enum(["image", "icon"]).optional(),
});
export const milestoneSchema = z.object({
  name: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
});

export type stepInputs = z.infer<typeof stepSchema>;
export type milestoneInputs = z.infer<typeof milestoneSchema>;

export const MAX_UPLOAD_SIZE = {
  docs: 10 * 1024 * 1024, // 10 MB
  images: 4 * 1024 * 1024, // 4 MB
};
export const COLORS = {
  light: {
    mainBackground: "#F6F8FC",
    mainContainer: "#FFFFFF",
    bodyText: "#4A4B57",
    border: "#E4E5E7",
    title: "#18181B",
    sideNavBar: "#FFFFFF",
    mainActions: "#264699",
    text: "#18181B",
    text2: "#6B7280",
    bgCustomer: "#F9FAFB",
    green: "#22C55E",
    yellow: "#F59E0B",
    red: "#EF4444",
  },
  dark: {
    mainBackground: "#1B1D2A",
    mainContainer: "#2C2F3A",
    bodyText: "#C2C2C3",
    border: "#474747",
    title: "#FFFFFF",
    sideNavBar: "#2C2F3A",
    mainActions: "#551898",
    text: "#FFFFFF",
    text2: "#9CA3AF",
    bgCustomer: "#1F2937",
    green: "#22C55E",
    yellow: "#F59E0B",
    red: "#EF4444",
  },
};
