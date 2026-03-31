export type ChatTypes = "dm" | "channel" | "group";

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
  emails: { email: "string"; _id: string }[];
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

export interface Country {
  code: string; // phone‑prefix, e.g. "+1", "+44", "+966", …
  flag: string; // URL to svg (or you could swap in an emoji here)
  name: string; // "United States", "United Kingdom", …
  countryCode: string; // "US", "GB", "SA", …
}
