import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios, { AxiosError } from "axios";
import {
  ContactsResponse,
  ContactSearchParams,
  ContactNoteParams,
  UpdateContactParams,
  GroupSearchParams,
  UpdateGroupParams,
  GroupContactsParams,
  ContactsState,
} from "./StoreTypes";
import Cookies from "js-cookie";

const getAuthHeaders = () => {
  const token = Cookies.get("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Async Thunks
export const fetchContacts = createAsyncThunk<
  ContactsResponse,
  ContactSearchParams
>(
  "contacts/fetchContacts",
  async ({ search, page, limit, sortOrder, sortBy }) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/phone/contacts/search`,
        {
          ...getAuthHeaders(),
          params: {
            q: search,
            page: page,
            limit: limit,
            sortBy,
            sortOrder,
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching contacts:", error);
      // Return empty contacts response instead of rejecting
      const emptyResponse: ContactsResponse = {
        contacts: [],
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      };
      return emptyResponse;
    }
  }
);

export const createContact = createAsyncThunk(
  "contacts/createContact",
  async (contactData: any, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/phone/contacts`,
        contactData,
        getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to create contact"
      );
    }
  }
);

export const addNote = createAsyncThunk(
  "contacts/addNote",
  async ({ id, contactNote }: ContactNoteParams, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/phone/contacts/${id}/notes`,
        contactNote,
        getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(axiosError.response?.data || "Failed to add note");
    }
  }
);

export const updateContact = createAsyncThunk(
  "contacts/updateContact",
  async ({ id, contactData }: UpdateContactParams, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/phone/contacts/${id}`,
        contactData,
        getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to update contact"
      );
    }
  }
);

export const deleteContact = createAsyncThunk(
  "contacts/deleteContact",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/phone/contacts/${id}`,
        getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to delete contact"
      );
    }
  }
);

export const deleteContactBatch = createAsyncThunk(
  "contacts/deleteContactBatch",
  async (contactIds: string[], { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/phone/contacts/batch`,
        {
          data: { contactIds },
          ...getAuthHeaders(),
        }
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to delete contacts"
      );
    }
  }
);

export const deleteGroupBatch = createAsyncThunk(
  "contacts/deleteGroupBatch",
  async (groupIds: string[], { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/phone/groups/batch`,
        {
          data: { groupIds },
          ...getAuthHeaders(),
        }
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to delete groups"
      );
    }
  }
);

export const fetchContactById = createAsyncThunk(
  "contacts/fetchContactById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/phone/contacts/${id}`,
        getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to fetch contact"
      );
    }
  }
);

// Group async thunks
export const createContactsGroup = createAsyncThunk(
  "contacts/createContactsGroup",
  async (groupData: any, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/phone/groups`,
        groupData,
        getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to create group"
      );
    }
  }
);

export const fetchContactsGroups = createAsyncThunk(
  "contacts/fetchContactsGroups",
  async (
    { search, page, limit, sortBy, sortOrder }: GroupSearchParams,
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/phone/groups/search`,
        {
          ...getAuthHeaders(),
          params: {
            name: search,
            page: page,
            limit: limit,
            sortOrder,
            sortBy,
          },
        }
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to fetch groups"
      );
    }
  }
);

export const fetchContactsGroupById = createAsyncThunk(
  "contacts/fetchContactsGroupById",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/phone/groups/${id}`,
        getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to fetch group"
      );
    }
  }
);

export const updateContactsGroup = createAsyncThunk(
  "contacts/updateContactsGroup",
  async ({ id, groupData }: UpdateGroupParams, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/phone/groups/${id}`,
        groupData,
        getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to update group"
      );
    }
  }
);

export const deleteContactsGroup = createAsyncThunk(
  "contacts/deleteContactsGroup",
  async (id: string, { rejectWithValue }) => {
    try {
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/phone/groups/${id}`,
        getAuthHeaders()
      );
      return id; // Return the id for optimistic updates
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to delete group"
      );
    }
  }
);

export const addContactsToGroup = createAsyncThunk(
  "contacts/addContactsToGroup",
  async ({ groupId, contacts }: GroupContactsParams, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/phone/groups/${groupId}/contacts`,
        { contacts },
        getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to add contacts to group"
      );
    }
  }
);

export const removeContactsFromGroup = createAsyncThunk(
  "contacts/removeContactsFromGroup",
  async ({ groupId, contacts }: GroupContactsParams, { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/phone/groups/${groupId}/contacts`,
        {
          ...getAuthHeaders(),
          data: { contacts },
        }
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to remove contacts from group"
      );
    }
  }
);

export const sendGroupMsg = createAsyncThunk(
  "contacts/sendGroupMsg",
  async (msgData: any, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/sms/tracking/send`,
        msgData,
        getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to send group message"
      );
    }
  }
);

export const fetchGroupMsgs = createAsyncThunk(
  "contacts/fetchGroupMsgs",
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/sms/tracking/group/${id}`,
        getAuthHeaders()
      );
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError;
      return rejectWithValue(
        axiosError.response?.data || "Failed to fetch group messages"
      );
    }
  }
);

// Initial state
const initialState: ContactsState = {
  contacts: {
    contacts: [],
    pagination: null,
  },
  groups: {
    groups: [],
    pagination: null,
  },
  messages: [],
  selectedContact: null,
  selectedGroup: null,
  selectedContactStatus: "idle",
  selectedGroupStatus: "idle",
  contactsStatus: "idle", // idle | loading | succeeded | failed
  groupsStatus: "idle",
  createContactStatus: "idle",
  updateContactStatus: "idle",
  deleteContactStatus: "idle",
  deleteContactBatchStatus: "idle",
  deleteGroupBatchStatus: "idle",
  createGroupStatus: "idle",
  updateGroupStatus: "idle",
  deleteGroupStatus: "idle",
  addNoteStatus: "idle",
  addContactsToGroupStatus: "idle",
  errors: {
    fetchContactsError: null,
    createContactError: null,
    updateContactError: null,
    deleteContactError: null,
    deleteContactBatchError: null,
    deleteGroupBatchError: null,
    fetchContactByIdError: null,
    fetchGroupsError: null,
    createGroupError: null,
    updateGroupError: null,
    deleteGroupError: null,
    fetchGroupByIdError: null,
    addNoteError: null,
    addContactsToGroupError: null,
    removeContactsFromGroupError: null,
  },
};

// Create the slice
const contactsSlice = createSlice({
  name: "contacts",
  initialState,
  reducers: {
    clearContactsStatus: (state) => {
      state.contactsStatus = "idle";
    },
    clearGroupsStatus: (state) => {
      state.groupsStatus = "idle";
    },
    clearSelectedContact: (state) => {
      state.selectedContact = null;
    },
    clearSelectedGroup: (state) => {
      state.selectedGroup = null;
    },
    clearContactsError: (state, action: PayloadAction<string | undefined>) => {
      // If a specific error key is provided clear only that error
      if (action.payload) {
        if (action.payload in state.errors) {
          state.errors[action.payload] = null;
        }
      } else {
        // If no specific error key provided clear all errors
        Object.keys(state.errors).forEach((key) => {
          state.errors[key] = null;
        });
      }
    },
  },
  extraReducers: (builder) => {
    // Fetch Contacts
    builder
      .addCase(fetchContacts.pending, (state) => {
        state.contactsStatus = "loading";
      })
      .addCase(fetchContacts.fulfilled, (state, action) => {
        state.contactsStatus = "succeeded";
        state.errors.fetchContactsError = null;

        // Handle the nested structure from the payload
        if (action.payload) {
          // Extract contacts array
          state.contacts.contacts = action.payload.contacts || [];

          // Extract pagination data
          state.contacts.pagination = {
            page: action.payload.page || 1,
            limit: action.payload.limit || 10,
            total: action.payload.total || 0,
            totalPages: action.payload.totalPages || 0,
          };
        } else {
          state.contacts.contacts = [];
          state.contacts.pagination = null;
        }
      })
      .addCase(fetchContacts.rejected, (state, action) => {
        state.contactsStatus = "failed";
        state.errors.fetchContactsError = action.payload || null;
      })

      // Create Contact
      .addCase(createContact.pending, (state) => {
        state.createContactStatus = "loading";
      })
      .addCase(createContact.fulfilled, (state) => {
        state.createContactStatus = "succeeded";
        state.errors.createContactError = null;
      })
      .addCase(createContact.rejected, (state, action) => {
        state.createContactStatus = "failed";
        state.errors.createContactError = action.payload || null;
      })

      // Update Contact
      .addCase(updateContact.pending, (state) => {
        state.updateContactStatus = "loading";
      })
      .addCase(updateContact.fulfilled, (state) => {
        state.updateContactStatus = "succeeded";
        state.errors.updateContactError = null;
      })
      .addCase(updateContact.rejected, (state, action) => {
        state.updateContactStatus = "failed";
        state.errors.updateContactError = action.payload || null;
      })

      // Delete Contact
      .addCase(deleteContact.pending, (state) => {
        state.deleteContactStatus = "loading";
      })
      .addCase(deleteContact.fulfilled, (state) => {
        state.deleteContactStatus = "succeeded";
      })
      .addCase(deleteContact.rejected, (state, action) => {
        state.deleteContactStatus = "failed";
        state.errors.deleteContactError = action.payload || null;
      })

      // Delete Contact Batch
      .addCase(deleteContactBatch.pending, (state) => {
        state.deleteContactBatchStatus = "loading";
      })
      .addCase(deleteContactBatch.fulfilled, (state) => {
        state.deleteContactBatchStatus = "succeeded";
      })
      .addCase(deleteContactBatch.rejected, (state, action) => {
        state.deleteContactBatchStatus = "failed";
        state.errors.deleteContactBatchError = action.payload || null;
      })

      // Delete Group Batch
      .addCase(deleteGroupBatch.pending, (state) => {
        state.deleteGroupBatchStatus = "loading";
      })
      .addCase(deleteGroupBatch.fulfilled, (state) => {
        state.deleteGroupBatchStatus = "succeeded";
      })
      .addCase(deleteGroupBatch.rejected, (state, action) => {
        state.deleteGroupBatchStatus = "failed";
        state.errors.deleteGroupBatchError = action.payload || null;
      })

      // Add Note
      .addCase(addNote.pending, (state) => {
        state.addNoteStatus = "loading";
      })
      .addCase(addNote.fulfilled, (state) => {
        state.addNoteStatus = "succeeded";
        state.errors.addNoteError = null;
      })
      .addCase(addNote.rejected, (state, action) => {
        state.addNoteStatus = "failed";
        state.errors.addNoteError = action.payload || null;
      })

      // Fetch Contact By Id
      .addCase(fetchContactById.pending, (state) => {
        state.selectedContactStatus = "loading";
      })
      .addCase(fetchContactById.fulfilled, (state, action) => {
        state.selectedContactStatus = "succeeded";
        state.errors.fetchContactByIdError = null;
        state.selectedContact = action.payload;
      })
      .addCase(fetchContactById.rejected, (state, action) => {
        state.selectedContactStatus = "failed";
        state.errors.fetchContactByIdError = action.payload || null;
      })

      // Fetch Groups
      .addCase(fetchContactsGroups.pending, (state) => {
        state.groupsStatus = "loading";
      })
      .addCase(fetchContactsGroups.fulfilled, (state, action) => {
        state.groupsStatus = "succeeded";
        state.errors.fetchGroupsError = null;

        // Handle the nested structure from the payload
        if (action.payload) {
          // Extract groups array
          state.groups.groups = action.payload.groups || [];

          // Extract pagination data
          state.groups.pagination = {
            page: action.payload.pagination?.page || 1,
            limit: action.payload.pagination?.limit || 10,
            total: action.payload.pagination?.total || 0,
            totalPages: action.payload.pagination?.totalPages || 0,
          };
        } else {
          state.groups.groups = [];
          state.groups.pagination = null;
        }
      })
      .addCase(fetchContactsGroups.rejected, (state, action) => {
        state.groupsStatus = "failed";
        state.errors.fetchGroupsError = action.payload || null;
      })

      // Create Group
      .addCase(createContactsGroup.pending, (state) => {
        state.createGroupStatus = "loading";
      })
      .addCase(createContactsGroup.fulfilled, (state) => {
        state.createGroupStatus = "succeeded";
        state.errors.createGroupError = null;
      })
      .addCase(createContactsGroup.rejected, (state, action) => {
        state.createGroupStatus = "failed";
        state.errors.createGroupError = action.payload || null;
      })

      // Update Group
      .addCase(updateContactsGroup.pending, (state) => {
        state.updateGroupStatus = "loading";
      })
      .addCase(updateContactsGroup.fulfilled, (state) => {
        state.updateGroupStatus = "succeeded";
        state.errors.updateGroupError = null;
      })
      .addCase(updateContactsGroup.rejected, (state, action) => {
        state.updateGroupStatus = "failed";
        state.errors.updateGroupError = action.payload || null;
      })

      // Delete Group
      .addCase(deleteContactsGroup.pending, (state) => {
        state.deleteGroupStatus = "loading";
      })
      .addCase(deleteContactsGroup.fulfilled, (state) => {
        state.deleteGroupStatus = "succeeded";
        state.errors.deleteGroupError = null;
      })
      .addCase(deleteContactsGroup.rejected, (state, action) => {
        state.deleteGroupStatus = "failed";
        state.errors.deleteGroupError = action.payload || null;
      })

      // Fetch Group By Id
      .addCase(fetchContactsGroupById.pending, (state) => {
        state.selectedGroupStatus = "loading";
      })
      .addCase(fetchContactsGroupById.fulfilled, (state, action) => {
        state.selectedGroupStatus = "succeeded";
        state.errors.fetchGroupByIdError = null;
        state.selectedGroup = action.payload;
      })
      .addCase(fetchContactsGroupById.rejected, (state, action) => {
        state.selectedGroupStatus = "failed";
        state.errors.fetchGroupByIdError = action.payload || null;
      })

      // Add Contacts To Group
      .addCase(addContactsToGroup.pending, (state) => {
        state.addContactsToGroupStatus = "loading";
      })
      .addCase(addContactsToGroup.fulfilled, (state) => {
        state.addContactsToGroupStatus = "succeeded";
        state.errors.addContactsToGroupError = null;
      })
      .addCase(addContactsToGroup.rejected, (state, action) => {
        state.addContactsToGroupStatus = "failed";
        state.errors.addContactsToGroupError = action.payload || null;
      })

      // Remove Contacts From Group
      .addCase(removeContactsFromGroup.pending, (state) => {
        state.groupsStatus = "loading";
      })
      .addCase(removeContactsFromGroup.fulfilled, (state) => {
        state.groupsStatus = "succeeded";
        state.errors.removeContactsFromGroupError = null;
      })
      .addCase(removeContactsFromGroup.rejected, (state, action) => {
        state.groupsStatus = "failed";
        state.errors.removeContactsFromGroupError = action.payload || null;
      })

      // Send Group MSG
      .addCase(sendGroupMsg.pending, () => {
        // state.addNoteStatus = "loading";
      })
      .addCase(sendGroupMsg.fulfilled, () => {
        // state.addNoteStatus = "succeeded";
      })
      .addCase(sendGroupMsg.rejected, () => {
        // state.addNoteStatus = "failed";
        // state.error = action.payload;
      })

      // Fetch Group MSGS
      .addCase(fetchGroupMsgs.pending, (state) => {
        state.selectedGroupStatus = "loading";
      })
      .addCase(fetchGroupMsgs.fulfilled, (state, action) => {
        state.selectedGroupStatus = "succeeded";
        state.messages = action.payload.data;
      })
      .addCase(fetchGroupMsgs.rejected, (state, action) => {
        state.selectedGroupStatus = "failed";
        state.errors.fetchGroupByIdError = action.payload || null;
      });
  },
});

export const {
  clearContactsStatus,
  clearGroupsStatus,
  clearSelectedContact,
  clearSelectedGroup,
  clearContactsError,
} = contactsSlice.actions;

export default contactsSlice.reducer;
