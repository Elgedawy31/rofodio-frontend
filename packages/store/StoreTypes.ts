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
  administrator: boolean;
  department?: string;
  emails: { email: "string"; _id: string }[];
  workspaceData: {
    twilio: {
      accountStatus: string;
      lastCallsBillingDate: string;
      nextCallsBillingDate: string;
      accountSid?: string;
      friendlyName?: string;
    };
  };
  // will be added later
  smsNumbers?: { _id: string; phoneNumber: string; service: string }[];
  submittedAt?: string;
}

export interface Phone {
  number: string;
  numbers: string[] | [];
  forwardingNumber: string;
  personal: string;
  status: string;
  lastCallTime: string;
}

export interface FlowChartItem {
  _id: string;
  file: string;
}

export interface KanbanOwner {
  type: string;
  id: string;
}
export interface Notice {
  _id: string;
  user: string;
  content: string;
  attachments: string[];
  created_at: string;
}

export interface SubTask {
  title: string;
  completed: boolean;
  archived: boolean;
  _id: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  type: "personal" | "team" | "project" | "work";
  assignedTo: User[];
  status: "Pending" | "In Progress" | "In Review" | "Completed";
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

export interface KanbanColumn {
  _id: string;
  title: string;
  order: number;
  badgeColor: string;
  isVisible: true;
  projects: Project[];
  tasks: Task[];
}

export interface NoteItem {
  _id: string;
  file: string;
  isViewed: boolean;
}

export interface ProjectsKanban {
  _id: string;
  type: string;
  owner: KanbanOwner;
  isPersonal: boolean;
  columns: KanbanColumn[];
  metadata: KanbanBoardMetadata;
}
export interface KanbanBoardMetadata {
  createdAt: string;
  updatedAt: string;
  version: number;
}
export interface UserInfo {
  _id: string;
  email: string;
  name: { first: string; last: string };
  avatar?: string | null;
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

export interface Member extends Omit<User, "name"> {
  name: string;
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

// Contact interfaces and types

export interface BasicNote {
  category: string;
  content: string;
  createdAt: string;
  id: string;
  updatedAt: string;
  userId: string;
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  name?: string;
  phoneNumber?: string;
  email?: string;
  phoneNumbers?: {
    phone: string;
    phoneType: string;
    _id?: string;
    id?: string;
  }[];
  emails?: { email: string; emailType: string; _id?: string; id?: string }[];
  addresses?: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    addressType: string;
    _id?: string;
    id?: string;
  }[];
  phonetic?: string;
  nickname?: string;
  avatar?: string;
  tags?: string[];
  notes?: BasicNote[];
  callHistory?: any[];
  scheduledMessages?: any[];
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
}

export interface ContactNote {
  id?: string;
  content: string;
  createdAt?: string;
}

export interface ContactWithNotes extends Omit<Contact, "notes"> {
  notes?: ContactNote[];
}

export interface ContactsResponse {
  contacts: Contact[] | [];
  total: number;
  totalPages: number;
  page: number;
  limit: number;
}

export interface Group {
  id: string;
  name: string;
  contacts: Contact[];
  createdAt?: string;
  updatedAt?: string;
  description?: string;
}

export interface GroupsResponse {
  groups: Group[];
  pagination: {
    total: number;
    totalPages: number;
    page: number;
    limit: number;
  };
}

export interface ContactSearchParams {
  search?: string;
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface ContactData {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email?: string;
  tags?: string[];
  id: string;
}

export interface GroupData {
  name: string;
  contacts?: string[]; // Array of contact IDs
}

// Define types for thunk parameters
export interface ContactNoteParams {
  id: string;
  contactNote: any;
}

export interface UpdateContactParams {
  id: string;
  contactData: any;
}

export interface GroupContactsParams {
  groupId: string;
  contacts: string[];
}

export interface UpdateGroupParams {
  id: string;
  groupData: any;
}

export interface GroupSearchParams {
  search?: string;
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

// Define error state type
export interface ErrorState {
  fetchContactsError: any | null;
  createContactError: any | null;
  updateContactError: any | null;
  deleteContactError: any | null;
  deleteContactBatchError: any | null;
  deleteGroupBatchError: any | null;
  fetchContactByIdError: any | null;
  fetchGroupsError: any | null;
  createGroupError: any | null;
  updateGroupError: any | null;
  deleteGroupError: any | null;
  fetchGroupByIdError: any | null;
  addNoteError: any | null;
  addContactsToGroupError: any | null;
  removeContactsFromGroupError: any | null;
  [key: string]: any | null;
}

// Define state type
export interface ContactsState {
  contacts: {
    contacts: Contact[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    } | null;
  };
  groups: {
    groups: Group[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    } | null;
  };
  messages: any[];
  selectedContact: Contact | null;
  selectedGroup: Group | null;
  selectedContactStatus: string;
  selectedGroupStatus: string;
  contactsStatus: string;
  groupsStatus: string;
  createContactStatus: string;
  updateContactStatus: string;
  deleteContactStatus: string;
  deleteContactBatchStatus: string;
  deleteGroupBatchStatus: string;
  createGroupStatus: string;
  updateGroupStatus: string;
  deleteGroupStatus: string;
  addNoteStatus: string;
  addContactsToGroupStatus: string;
  errors: ErrorState;
}
