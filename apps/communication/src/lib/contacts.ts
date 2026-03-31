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

interface Emails {
  email: string;
  emailType: string;
  _id: string;
}

export interface ContactData {
  firstName: string;
  lastName: string;
  phoneNumber: string;
  emails: Emails[];
  tags?: string[];
  id: string;
  avatar: string;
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
