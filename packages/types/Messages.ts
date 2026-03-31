import { User } from "./Auth";
import { Project } from "./ProjectsKanban";

export type ChatTypes = "dm" | "channel" | "group";


export interface  Messages {
  channel: { [key: string]: ChatMessages };
  group: { [key: string]: ChatMessages };
  dm: { [key: string]: ChatMessages };
};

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

export interface FetchChannelAttachmentsParams {
  channelId: string;
  page?: number;
  limit?: number;
  fetchAttachments?: boolean;
}

export interface FetchGroupAttachmentsParams {
  groupId: string;
  page?: number;
  limit?: number;
  fetchAttachments?: boolean;
}

export interface FetchDirectAttachmentsParams {
  otherUserId: string;
  page?: number;
  limit?: number;
  fetchAttachments?: boolean;
}

export interface UpdateMessagePayload {
  messageId: string;
  updateData: any;
}

export interface PinMessageParams {
  messageId: string;
  duration: number;
}

export interface UnpinMessageParams {
  messageId: string;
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

export interface LoadInfo {
  lastLoadedPage: number;
  fullyLoaded: boolean;
}

export interface Member extends Omit<User, "name"> {
  name: string;
}

// export interface Project {
//   id: string;
//   _id: string;
//   name: string;
// }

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
export interface Group {
  _id: string;
  name: string;
  projectId: Project;
  type: "group";
  createdAt: string;
  updatedAt: string;
  archived: boolean;
  createdBy: Member;
  members: Member[];
  files: any[]; // If you have a specific file structure, replace `any` with that type
  photo: string | null;
  hasNewMessages?: any;
}

export interface ChatState {
  channels: {
    list: Channel[];
    isLoading: boolean;
    error: any;
  };
  groups: {
    list: Group[];
    isLoading: boolean;
    error: any;
  };
  messages: {
    channel: { [key: string]: ChatMessages };
    group: { [key: string]: ChatMessages };
    dm: { [key: string]: ChatMessages };
  };
  chatLoadInfo: {
    channel: { [key: string]: LoadInfo };
    group: { [key: string]: LoadInfo };
    dm: { [key: string]: LoadInfo };
  };
  attachments:
    | {
        channel: { [key: string]: ChatMessages };
        group: { [key: string]: ChatMessages };
        dm: { [key: string]: ChatMessages };
      }
    | Record<string, any>;
  attachmentsLoadInfo: {
    channel: { [key: string]: LoadInfo };
    group: { [key: string]: LoadInfo };
    dm: { [key: string]: LoadInfo };
  };
  activeChat: {
    type: ChatTypes | null;
    id: string | null;
    members: (Omit<User, "name"> & { name: string })[];
    name: string;
  };
  searchTerm: string;
  messagesNotifications: messagesNotificationsParams;
}

export interface messagesNotificationsParams {
  channel: string[];
  group: string[];
  dm: string[];
}
export interface EditChannelParams {
  channelId: string;
  name?: string;
  members?: string[];
}

export interface EditGroupParams {
  groupId: string;
  name?: string;
  members?: string[];
}

export interface ChatData {
  type: ChatTypes;
  id: string;
  name?: string;
  members?: User[];
}

export interface MessageInfo {
  messageId: string;
  chatId: string;
  chatType: ChatTypes;
}

// export interface AttachmentInfo {
//   url: string;
//   messageId: string;
//   senderId: {
//     _id: string;
//   };
//   createdAt: string;
// }

export interface PinnedMessageData {
  type: ChatTypes;
  roomId: string;
  pinnedMessages: PinnedMessage[];
}

export interface SetPinnedMessagesPayload {
  conversationType: ChatTypes;
  conversationId: string;
  pinnedMessages: PinnedMessage[];
}

export interface MessageNotificationData {
  sender: {
    id: string;
    name: {
      first: string;
    };
  };
  conversationId: string;
  conversationType: ChatTypes;
  message: {
    content: string;
    attachments?: any[];
  };
}

export interface Chat {
  id: string;
  type: ChatTypes;
}
export interface ChatInfo extends Partial<User> {
  fullyLoaded: boolean;
  lastLoadedPage: number;
  members?: string[];
}

export interface MessageData {
  content: string;
  attachments?: string[];
  special: boolean;
  replyTo?: Message | undefined;
  mentions: string[];
  channelId: string;
  groupId: string;
  receiverId: string;
}

export interface CreateEntity {
  name: string;
  members: string[];
  projectId: string | undefined;
}

export interface EntityMember {
  id: string;
  _id?: string;
  name?: string;
  email?: string;
  avatar?: string;
}

export interface Entity {
  _id: string;
  name: string;
  members: EntityMember[];
  createdBy?: {
    _id?: string;
  };
  projectId?: any;
}

export interface ActiveChat {
  type: ChatTypes | null;
  id: string | null;
  members: (Omit<User, "name"> & { name: string })[];
  name: string;
}

export interface ChatLoadInfo {
  channel: { [key: string]: LoadInfo };
  group: { [key: string]: LoadInfo };
  dm: { [key: string]: LoadInfo };
}
