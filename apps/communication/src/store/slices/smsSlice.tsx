import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios, { AxiosError } from "axios";
import { getAuthHeaders } from "@rofodio/utils/utils";
import { AllConversationsResponse, AllTemplateResponse, ContactScheduledSMSResponse, ConversationItem, ConversationResponse, CreateTemplateData, CreateTemplateResponse, DeleteSMSReturnData, DeleteTemplateResponse, ErrorResponse, GetAllConversationsParams, GetAllSMSParams, GetAllSMSResponse, GetAllTemplateParams, GetContactConversationParams, GetContactScheduledSMSParams, GetScheduleConversationParams, GetScheduleConversationResponse, PermanentDeleteScheduleSMSResponse, PermanentDeleteSMSParams, PermanentDeleteSMSReturnData, ResetSMSSettingsApiResponse, RestoreSMSParams, RestoreSMSReturnData, ScheduledConversation, ScheduledSMS, ScheduleSMSData, ScheduleSMSResponse, SendSMSApiResponse, SendSMSData, SMS, SMSSettingsData, SMSSettingsResponse, SoftDeleteSMSParams, TemplateResponse, UpdateSMSParams, UpdateSMSResponse, UpdateSMSSettingsResponse, UpdateTemplateParams, UpdateTemplateResponse, UploadMMSMediaResponse } from "../../lib/Sms";
import { RootState } from "../store";
import showToast from "@rofodio/utils/show-toast";

interface UpdateContactTag {
   id: string;
  contactData: {
    tags: string[];
  } ;
};
// Async thunk for MMS media upload
export const uploadMMSMedia = createAsyncThunk<
  UploadMMSMediaResponse,
  File[],
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }>(
    "sms/uploadMMSMedia",
    async (files, { rejectWithValue }) => {
      try {
        const headers = getAuthHeaders();
        // Create FormData and append files
        const formData = new FormData();
        files.forEach((file) => {
          // Replace spaces with underscores in filename
          const newFile = new File([file], file.name.replace(/\s+/g, '_'), {
            type: file.type,
            lastModified: file.lastModified
          });
          formData.append("files", newFile);
        });

        // Set content type for multipart form data
        (headers.headers as Record<string, string>)["Content-Type"] = "multipart/form-data";
        const response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/files/upload-file/mms-media`,
          formData,
          headers
        );
        return response.data;
      } catch (error: any) {
        showToast("Failed to upload MMS media", "error");
        if (!error.response) {
          return rejectWithValue({
            message: "Network error - failed to reach server",
          });
        }
        return rejectWithValue(
          error.response.data || {
            message: error.message || "Failed to upload MMS media",
          }
        );
      }
    }
  );

// Async thunks for regular SMS
export const sendSMS = createAsyncThunk<
  SendSMSApiResponse,
  SendSMSData,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }>(
    "sms/sendSMS",
    async (smsData, { rejectWithValue }) => {
      try {
        const headers = getAuthHeaders();

        const response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/sms/tracking/send`,
          {
            recipientIds: smsData.recipientIds || [],
            messageBody: smsData.messageBody,
            templateId: smsData.templateId,
            isGroup: smsData.isGroup || false,
            groupId: smsData.groupId,
            directPhoneNumbers: smsData.directPhoneNumbers || [],
            mediaUrls: smsData.mediaUrls || [],
          },
          headers
        );
        return response.data;
      } catch (error: any) {
        showToast("Failed to send SMS", "error");
        if (!error.response) {
          return rejectWithValue({
            message: "Network error - failed to reach server",
          });
        }
        return rejectWithValue(
          error.response.data || {
            message: error.message || "Failed to send SMS",
          }
        );
      }
    }
  );

export const getAllSMS = createAsyncThunk<
  GetAllSMSResponse,
  GetAllSMSParams,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }>(
    "sms/getAllSMS",
    async (
      params = {
        page: 1,
        limit: 10,
        sort: null,
        search: null,
        status: null,
        template: null,
        date: null,
        startDate: null,
        endDate: null,
        messageStatus: null,
        showDeleted: false,
      },
      { rejectWithValue }
    ) => {
      try {
        const headers = getAuthHeaders();

        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/sms/tracking`,
          {
            headers: headers.headers,
            params: {
              page: params.page,
              limit: params.limit,
              ...(params.sort && { sort: params.sort }),
              ...(params.search && { search: params.search }),
              ...(params.status && { status: params.status }),
              ...(params.template && { template: params.template }),
              ...(params.date && { date: params.date }),
              ...(params.startDate && { startDate: params.startDate }),
              ...(params.endDate && { endDate: params.endDate }),
              ...(params.messageStatus && {
                messageStatus: params.messageStatus,
              }),
              ...(params.adminViewOwnOnly && { adminViewOwnOnly: params.adminViewOwnOnly }),
              showDeleted: params.showDeleted || false,
            },
          }
        );
        return response.data;
      } catch (error: any) {
        if (error.response) {
          return rejectWithValue({
            status: error.response.status,
            message: error.response.data?.message || "Authentication failed",
            data: error.response.data,
          });
        }
        return rejectWithValue({ message: error.message });
      }
    }
  );

export const getContactConversation = createAsyncThunk<
  ConversationResponse,
  GetContactConversationParams,
  {
    state: RootState;
    rejectValue: ErrorResponse;
    arg: GetContactConversationParams;
  }
>(
  "sms/getContactConversation",
  async (
    { contactId, contactId2, showDeleted = false, page = 1, append = false },
    { rejectWithValue }
  ) => {
    try {
      const headers = getAuthHeaders();

      // const response = await axios.get(
      //   `${import.meta.env.VITE_API_BASE_URL
      //   }/sms/tracking/conversation/${contactId}`,
      //   {
      //     headers: headers.headers,
      //     params: {
      //       showDeleted,
      //       page,
      //       limit: 10,
      //     },
      //   }
      // );

      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL
        }/sms/tracking/conversation/${contactId}?participant2Id=${contactId2}`,
        {
          headers: headers.headers,
          params: {
            showDeleted,
            page,
            limit: 10,
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const softDeleteSMS = createAsyncThunk<
  DeleteSMSReturnData,
  SoftDeleteSMSParams,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }>(
    "sms/softDeleteSMS",
    async ({ smsId, recipientId }, { rejectWithValue }) => {
      try {
        const headers = getAuthHeaders();

        const response = await axios.patch(
          `${import.meta.env.VITE_API_BASE_URL
          }/sms/tracking/softDelete/${smsId}/recipient/${recipientId}`,
          {},
          headers
        );
        return { smsId, recipientId, ...response.data };
      } catch (error: any) {
        return rejectWithValue(error.response.data?.error);
      }
    }
  );

export const permanentDeleteSMS = createAsyncThunk<
  PermanentDeleteSMSReturnData,
  PermanentDeleteSMSParams,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }>(
    "sms/permanentDeleteSMS",
    async ({ messageId, recipientId }, { rejectWithValue }) => {
      try {
        const headers = getAuthHeaders();

        const response = await axios.delete(
          `${import.meta.env.VITE_API_BASE_URL
          }/sms/tracking/permanentDelete/${messageId}/recipient/${recipientId}`,
          headers
        );
        return { messageId, recipientId, ...response.data };
      } catch (error: any) {
        return rejectWithValue(error.response.data);
      }
    }
  );

export const restoreSMS = createAsyncThunk<
  RestoreSMSReturnData,
  RestoreSMSParams,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }>(
    "sms/restoreSMS",
    async ({ smsId, recipientId }, { rejectWithValue }) => {
      try {
        const headers = getAuthHeaders();

        const response = await axios.patch(
          `${import.meta.env.VITE_API_BASE_URL
          }/sms/tracking/${smsId}/recipient/${recipientId}/restore`,
          {},
          headers
        );
        return { smsId, recipientId, ...response.data };
      } catch (error: any) {
        return rejectWithValue(error.response.data);
      }
    }
  );

// Async thunks for scheduled SMS
export const scheduleNewSMS = createAsyncThunk<
  ScheduleSMSResponse,
  ScheduleSMSData,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }>(
    "sms/scheduleNewSMS",
    async (scheduleData, { rejectWithValue }) => {
      try {
        const headers = getAuthHeaders();

        const response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/sms/schedule`,
          {
            recipients: scheduleData.recipients || [],
            messageBody: scheduleData.messageBody,
            sendAt: scheduleData.sendAt,
            templateId: scheduleData.templateId,
            mediaUrls: scheduleData.mediaUrls || [],
            directPhoneNumbers: scheduleData.directPhoneNumbers || [],
          },
          headers
        );
        return response.data;
      } catch (error: any) {
        return rejectWithValue(error.response.data);
      }
    }
  );

export const updateScheduledSMS = createAsyncThunk<
  UpdateSMSResponse,
  UpdateSMSParams,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }>(
    "sms/updateScheduledSMS",
    async ({ id, updateData }, { rejectWithValue }) => {
      try {
        const headers = getAuthHeaders();

        const response = await axios.put(
          `${import.meta.env.VITE_API_BASE_URL}/sms/schedule/${id}`,
          {
            // messageBody: updateData.messageBody,
            sendAt: updateData.sendAt,
            // templateId: updateData.templateId,
            recipients: updateData.recipients || [],
            directPhoneNumbers: updateData.directPhoneNumbers || [],
          },
          headers
        );
        return response.data;
      } catch (error: any) {
        return rejectWithValue(error.response.data);
      }
    }
  );

export const getAllScheduledConversations = createAsyncThunk<
  GetScheduleConversationResponse,
  GetScheduleConversationParams,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }>(
    "sms/getAllScheduledConversations",
    async (
      params = { page: 1, limit: 20, showDeleted: false, append: false },
      { rejectWithValue }
    ) => {
      try {
        const headers = getAuthHeaders();

        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/sms/schedule/allConversations`,
          {
            headers: headers.headers,
            params: {
              page: params.page,
              limit: params.limit,
              showDeleted: params.showDeleted,
              append: params.append,
            },
          }
        );
        return response.data;
      } catch (error: any) {
        return rejectWithValue(error.response?.data || error.message);
      }
    }
  );

export const getContactScheduledSMS = createAsyncThunk<
  ContactScheduledSMSResponse,
  GetContactScheduledSMSParams,
  {
    state: RootState;
    rejectValue: ErrorResponse;
    arg: GetContactScheduledSMSParams;
  }>(
    "sms/getContactScheduledSMS",
    async (
      { contactId, page = 1, append = false, contactId2 },
      { rejectWithValue }
    ) => {
      try {
        const headers = getAuthHeaders();

        const response = await axios.get(
          `${import.meta.env.VITE_API_BASE_URL}/sms/schedule/contact/${contactId}?participant2Id=${contactId2}`,
          {
            headers: headers.headers,
            params: {
              page,
            },
          }
        );
        return response.data;
      } catch (error: any) {
        return rejectWithValue(error.response.data);
      }
    }
  );

export const permanentDeleteScheduledSMS = createAsyncThunk<
  PermanentDeleteScheduleSMSResponse,
  PermanentDeleteSMSParams,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }
>(
  "sms/permanentDeleteScheduledSMS",
  async ({ messageId, recipientId }, { rejectWithValue }) => {
    try {
      const headers = getAuthHeaders();

      const response = await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL
        }/sms/schedule/${messageId}/recipient/${recipientId}/permanent`,
        headers
      );
      return { messageId, recipientId, ...response.data };
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const getAllConversations = createAsyncThunk<
  AllConversationsResponse,
  GetAllConversationsParams,
  {
    state: RootState;
    rejectValue: ErrorResponse;
    arg: GetAllConversationsParams;
  }
>(
  "sms/getAllConversations",
  async (
    params = { page: 1, limit: 20, showDeleted: false },
    { rejectWithValue }
  ) => {
    try {
      const headers = getAuthHeaders();

      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/sms/tracking/allConversations`,
        {
          headers: headers.headers,
          params: {
            page: params.page,
            limit: params.limit,
            showDeleted: params.showDeleted,
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// Template-related thunks
export const createTemplate = createAsyncThunk<
  CreateTemplateResponse,
  CreateTemplateData,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }
>(
  "sms/createTemplate",
  async (templateData, { rejectWithValue }) => {
    try {
      const headers = getAuthHeaders();

      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/sms/templete`,
        {
          title: templateData.title,
          messageBody: templateData.messageBody,
          targetRecipients: templateData.targetRecipients || [],
          directPhoneNumbers: templateData.directPhoneNumbers || [],
        },
        headers
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data?.error);
    }
  }
);

export const updateTemplate = createAsyncThunk<
  UpdateTemplateResponse,
  UpdateTemplateParams,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }
>(
  "sms/updateTemplate",
  async ({ id, updateData }, { rejectWithValue }) => {
    try {
      const headers = getAuthHeaders();

      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/sms/templete/${id}`,
        {
          title: updateData.title,
          messageBody: updateData.messageBody,
          targetRecipients: updateData.targetRecipients || [],
          recipientsToRemove: updateData.recipientsToRemove || [],
          directPhoneNumbers: updateData.directPhoneNumbers || [],
          directNumbersToRemove: updateData.directNumbersToRemove || [],
        },
        headers
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data?.error);
    }
  }
);

export const deleteTemplate = createAsyncThunk<
  DeleteTemplateResponse,
  string,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }>(
    "sms/deleteTemplate",
    async (id, { rejectWithValue }) => {
      try {
        const headers = getAuthHeaders();

        const response = await axios.delete(
          `${import.meta.env.VITE_API_BASE_URL}/sms/templete/${id}`,
          headers
        );
        return { id, ...response.data };
      } catch (error: any) {
        return rejectWithValue(error.response.data?.error);
      }
    }
  );

export const getAllTemplates = createAsyncThunk<
  AllTemplateResponse,
  GetAllTemplateParams,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }
>(
  "sms/getAllTemplates",
  async (
    params = {
      page: 1,
      limit: 10,
      sort: null,
      search: null,
      append: false,
    },
    { rejectWithValue }
  ) => {
    try {
      const headers = getAuthHeaders();

      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/sms/templete`,
        {
          headers: headers.headers,
          params: {
            page: params.page,
            limit: params.limit,
            ...(params.sort && { sort: params.sort }),
            ...(params.search && { search: params.search }),
          },
        }
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const updateSMSSettings = createAsyncThunk<
  UpdateSMSSettingsResponse,
  SMSSettingsData,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }
>(
  "sms/updateSMSSettings",
  async (settingsData, { rejectWithValue }) => {
    try {
      const headers = getAuthHeaders();

      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/sms/setting`,
        {
          flashSmsEnabled: settingsData.flashSmsEnabled,
          messageSendingSpeed: settingsData.messageSendingSpeed,
          retrySettings: settingsData.retrySettings,
        },
        headers
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const resetSMSSettings = createAsyncThunk<
  ResetSMSSettingsApiResponse,
  void,
  {
    state: RootState;
    rejectValue: ErrorResponse;
  }
>(
  "sms/resetSMSSettings",
  async (_, { rejectWithValue }) => {
    try {
      const headers = getAuthHeaders();
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/sms/setting/reset`,
        {},
        headers
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

export const updateContactTag = createAsyncThunk(
  "contacts/updateContact",
  async ({ id, contactData }: UpdateContactTag, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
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

//! not used
export const getAllUsers = createAsyncThunk<
  any[],
  void,
  {
    rejectValue: ErrorResponse;
  }
>(
  "sms/getAllUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/users`,
        getAuthHeaders()
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || {
        message: error.message || "Failed to fetch users"
      });
    }
  }
);

interface SMSState {
  messages: {
    data: SMS[];
    count: number;
    total: number;
    totalPages: number;
    currentPage: number;
  };
  scheduledMessages: {
    data: ScheduledSMS[];
    count: number;
    total: number;
    totalPages: number;
    currentPage: number;
  };
  selectedMessage: SMS | null;
  selectedScheduledMessage: ScheduledSMS | null;
  conversation: {
    data: ConversationItem[];
    count?: number;
    total?: number;
    totalPages?: number;
    currentPage?: number;
    success?: boolean;
    message?: string;
    error?: string;
  };
  conversations: {
    data: (ConversationItem | ScheduledConversation)[];
    count: number;
    total: number;
    totalPages: number;
    currentPage: number;
    isDeletedMessages?: boolean;
  };
  templates: {
    data: TemplateResponse[];
    total: number;
    totalPages: number;
    currentPage: number;
  };
  status: "idle" | "loading" | "succeeded" | "failed" | 'deleted';
  error: ErrorResponse | string | null;
  conversationsStatus: "idle" | "loading" | "succeeded" | "failed";
  conversationsError: ErrorResponse | string | null;
  selectedTemplate: TemplateResponse | null;
  templatesStatus: "idle" | "loading" | "succeeded" | "failed";
  templatesError: ErrorResponse | null;
  scheduledStatus: "idle" | "loading" | "succeeded" | "failed";
  scheduledError: ErrorResponse | null;
  settings: {
    data: SMSSettingsResponse | null;
    status: "idle" | "loading" | "succeeded" | "failed";
    error: ErrorResponse | string | null;
  };
  users: {
    data: any[];
    status: "idle" | "loading" | "succeeded" | "failed";
    error: ErrorResponse | string | null;
  };
}

const smsSlice = createSlice({
  name: "sms",
  initialState: {
    messages: {
      data: [],
      count: 0,
      total: 0,
      totalPages: 0,
      currentPage: 1
    },
    scheduledMessages: {
      data: [],
      count: 0,
      total: 0,
      totalPages: 0,
      currentPage: 1
    },
    selectedMessage: null,
    selectedScheduledMessage: null,
    conversation: {
      data: [],
    },
    conversations: {
      data: [],
      count: 0,
      total: 0,
      totalPages: 0,
      currentPage: 1,
      isDeletedMessages: false,
    },
    templates: {
      data: [],
      total: 0,
      totalPages: 0,
      currentPage: 1,
    },
    status: "idle",
    error: null,
    conversationsStatus: "idle",
    conversationsError: null,
    // templates: [],
    selectedTemplate: null,
    templatesStatus: "idle" as "idle" | "loading" | "succeeded" | "failed",
    templatesError: null as null | ErrorResponse,
    scheduledStatus: "idle" as "idle" | "loading" | "succeeded" | "failed",
    scheduledError: null as null | ErrorResponse,
    settings: {
      data: null,
      status: "idle" as "idle" | "loading" | "succeeded" | "failed",
      error: null as null | ErrorResponse,
    },
    users: {
      data: [],
      status: "idle" as "idle" | "loading" | "succeeded" | "failed",
      error: null as null | ErrorResponse,
    },
  } as SMSState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearStatus: (state) => {
      state.status = "idle";
    },
    clearSelectedMessage: (state) => {
      state.selectedMessage = null;
    },
    clearSelectedScheduledMessage: (state) => {
      state.selectedScheduledMessage = null;
    },
    clearConversationsError: (state) => {
      state.conversationsError = null;
    },
    clearSelectedTemplate: (state) => {
      state.selectedTemplate = null;
    },
    clearScheduledError: (state) => {
      state.scheduledError = null;
    },
    clearSettingsError: (state) => {
      state.settings.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Handle regular SMS actions
      .addCase(getAllSMS.pending, (state) => {
        state.status = "loading";
      })
      .addCase(getAllSMS.fulfilled, (state, action: PayloadAction<GetAllSMSResponse>) => {
        state.status = "succeeded";
        state.messages = action.payload;
      })
      .addCase(getAllSMS.rejected, (state, action: { payload?: ErrorResponse }) => {
        state.status = "failed";
        state.error = action.payload?.message || "An error occurred";
      })
      .addCase(getContactConversation.pending, (state, action) => {
        state.status = "loading";
        state.conversation.success = undefined;
        state.conversation.message = undefined;
        state.conversation.error = undefined;
        // Clear conversation data when not appending
        if (!action.meta.arg.append) {
          state.conversation.data = [];
        }
      })
      .addCase(getContactConversation.fulfilled, (state, action: PayloadAction<ConversationResponse, string, { arg: GetContactConversationParams }>) => {
        state.status = "succeeded";
        if (action.meta.arg.append) {
          // When appending, combine existing messages with new ones
          state.conversation = {
            ...action.payload,
            data: [...(state.conversation.data || []), ...action.payload.data],
          };
        } else {
          // For initial load or refresh, just set the entire payload
          state.conversation = action.payload;
        }
      })
      .addCase(getContactConversation.rejected, (state, action) => {
        state.status = "failed";
        const errorPayload = action.payload as ErrorResponse;
        state.conversation.success = false;
        state.conversation.message = errorPayload?.message || "Failed to load conversation";
        state.conversation.error = errorPayload?.error || undefined;
        state.error = errorPayload?.message || "An error occurred";
      })
      .addCase(softDeleteSMS.fulfilled, (state, action: PayloadAction<DeleteSMSReturnData>) => {
        state.status = "deleted";

      })
      .addCase(softDeleteSMS.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as ErrorResponse;

      })
      .addCase(permanentDeleteSMS.fulfilled, (state, action: PayloadAction<PermanentDeleteSMSReturnData>) => {
        if (state.conversation?.data) {
          // state.conversation.data = state.conversation.data.filter(
          //   (message) => message.contactId !== action.payload.messageId
          // );
        }
      })
      .addCase(restoreSMS.fulfilled, (state, action: PayloadAction<RestoreSMSReturnData>) => {
        if (state.conversation?.data) {
          // const index = state.conversation.data.findIndex(
          //   (msg) => msg.contactId === action.payload.smsId
          // );
          // if (index !== -1) {
          //   state.conversation.data[index].isDeleted = false;
          //   // state.conversation.data[index].deletedAt = undefined;
          // }
        }
      })
      .addCase(getAllScheduledConversations.pending, (state) => {
        state.conversationsStatus = "loading";
      })
      .addCase(getAllScheduledConversations.fulfilled, (state, action: PayloadAction<GetScheduleConversationResponse, string, { arg: GetScheduleConversationParams }>) => {
        state.conversationsStatus = "succeeded";
        if (action.meta.arg.append) {
          // When appending, combine existing conversations with new ones
          state.conversations = {
            ...action.payload,
            data: [...(state.conversations.data || []), ...action.payload.data],
          };
        } else {
          // For initial load or refresh, just set the entire payload
          state.conversations = action.payload;
        }
      })
      .addCase(getAllScheduledConversations.rejected, (state, action) => {
        state.conversationsStatus = "failed";
        state.conversationsError = action.payload as ErrorResponse;
      })
      .addCase(scheduleNewSMS.fulfilled, (state, action: PayloadAction<ScheduleSMSResponse>) => {
        if (!state.scheduledMessages.data) {
          state.scheduledMessages = {
            data: [action.payload.data],
            count: 1,
            total: 1,
            totalPages: 1,
            currentPage: 1,
          };
        } else {
          state.scheduledMessages.data.unshift(action.payload.data);
          state.scheduledMessages.count++;
          state.scheduledMessages.total++;
        }
        state.scheduledStatus = "succeeded";
      })
      .addCase(updateScheduledSMS.fulfilled, (state, action: PayloadAction<UpdateSMSResponse>) => {
        if (state.scheduledMessages.data) {
          const index = state.scheduledMessages.data.findIndex(
            (msg) => msg._id === action.payload.data._id
          );
          if (index !== -1) {
            state.scheduledMessages.data[index] = {
              ...state.scheduledMessages.data[index],
              ...action.payload.data,
            };
          }
        }
        state.scheduledStatus = "succeeded";
      })
      .addCase(permanentDeleteScheduledSMS.fulfilled, (state, action: PayloadAction<PermanentDeleteScheduleSMSResponse>) => {
        if (state.scheduledMessages?.data) {
          // Find the message
          const messageIndex = state.scheduledMessages.data.findIndex(
            (msg) => msg._id === action.payload.messageId
          );

          if (messageIndex !== -1) {
            // Remove the recipient from the message
            const message = state.scheduledMessages.data[messageIndex];
            const updatedRecipients = message.recipients.filter(
              (r) => '_id' in r && r._id !== action.payload.recipientId
            );

            if (updatedRecipients.length === 0) {
              // If no recipients left, remove the entire message
              state.scheduledMessages.data.splice(messageIndex, 1);
            } else {
              // Otherwise, update the recipients list
              state.scheduledMessages.data[messageIndex].recipients =
                updatedRecipients;
            }
          }
        }
      })
      .addCase(getAllConversations.pending, (state) => {
        state.conversationsStatus = "loading";
      })
      .addCase(getAllConversations.fulfilled, (state, action: PayloadAction<AllConversationsResponse, string, { arg: GetAllConversationsParams }>) => {
        state.conversationsStatus = "succeeded";
        if (action.meta.arg.append) {
          // When appending, combine existing conversations with new ones
          state.conversations = {
            ...action.payload,
            data: [...(state.conversations.data || []), ...action.payload.data],
          };
        } else {
          // For initial load or refresh, just set the entire payload
          state.conversations = action.payload;
        }
      })
      .addCase(getAllConversations.rejected, (state, action) => {
        state.conversationsStatus = "failed";
        state.conversationsError = action.payload as ErrorResponse;
      })
      // Template-related cases
      .addCase(getAllTemplates.pending, (state) => {
        state.templatesStatus = "loading";
      })
      .addCase(getAllTemplates.fulfilled, (state, action: { payload: AllTemplateResponse; meta: { arg: GetAllTemplateParams } }) => {
        state.templatesStatus = "succeeded";
        if (action.meta?.arg?.append) {
          // Append new templates to existing ones
          state.templates.data = [...state.templates.data, ...action.payload.data];
          state.templates.total = action.payload.total;
          state.templates.totalPages = action.payload.totalPages;
          state.templates.currentPage = action.payload.currentPage;
        } else {
          // Replace existing templates
          state.templates = action.payload;
        }
      })
      .addCase(getAllTemplates.rejected, (state, action) => {
        state.templatesStatus = "failed";
        state.templatesError = action.payload as ErrorResponse;
      })
      .addCase(updateTemplate.fulfilled, (state, action: PayloadAction<UpdateTemplateResponse>) => {
        if (!state.templates?.data || !Array.isArray(state.templates.data)) return;

        const updatedTemplate = action.payload as unknown as TemplateResponse & {
          _id: string;
          targetRecipients?: string[];
          directPhoneNumbers?: string[];
        };
        if (!updatedTemplate?._id) return;

        const index = state.templates.data.findIndex(
          (template) => template && '_id' in template && template._id === updatedTemplate._id
        );

        if (index !== -1) {
          const currentTemplate = state.templates.data[index];
          state.templates.data[index] = {
            ...currentTemplate,
            ...updatedTemplate,
            ...('targetRecipients' in updatedTemplate ? {
              targetRecipients: updatedTemplate.targetRecipients || []
            } : {}),
            ...('directPhoneNumbers' in updatedTemplate ? {
              directPhoneNumbers: updatedTemplate.directPhoneNumbers || []
            } : {})
          };
        }
      })
      .addCase(updateTemplate.rejected, (state, action) => {
        state.error = action.payload as ErrorResponse;
      })
      .addCase(createTemplate.fulfilled, (state, action: PayloadAction<CreateTemplateResponse>) => {
        state.templatesStatus = "succeeded";

        // If templates is an object with data array (paginated response)
        if (state.templates && Array.isArray(state.templates.data)) {
          // Add the new template at the beginning of the array
          state.templates.data.unshift(action.payload.data);
          state.templates.total += 1;
        }
        // If templates is just a plain array
        else if (Array.isArray(state.templates)) {
          state.templates.unshift(action.payload.data);
        }
        // If templates structure is not initialized yet
        else {
          state.templates = {
            data: [action.payload.data],
            total: 1,
            totalPages: 1,
            currentPage: 1,
          };
        }
      })
      .addCase(createTemplate.rejected, (state, action) => {
        state.error = action.payload as ErrorResponse;
      })
      .addCase(deleteTemplate.fulfilled, (state, action: PayloadAction<DeleteTemplateResponse>) => {
        if (state.templates && state.templates.data) {
          state.templates.data = state.templates.data.filter(
            (template) => {
              if (!template) return true;
              const templateId = '_id' in template ? template._id :
                'id' in template ? template.id :
                  undefined;
              const payloadId = '_id' in action.payload ? action.payload._id :
                'id' in action.payload ? action.payload.id :
                  undefined;
              return templateId !== payloadId;
            }
          );
        }
      })
      .addCase(deleteTemplate.rejected, (state, action) => {
        state.error = action.payload as ErrorResponse;
      })
      .addCase(getContactScheduledSMS.fulfilled, (state, action: PayloadAction<ContactScheduledSMSResponse, string, { arg: GetContactScheduledSMSParams }>) => {
        if (action.meta.arg.append) {
          // When appending, combine existing messages with new ones
          state.scheduledMessages = {
            ...action.payload,
            data: [
              ...(state.scheduledMessages?.data || []),
              ...(action.payload.data || []),
            ],
          };
        } else {
          state.scheduledMessages = action.payload;
        }
      })
      .addCase(scheduleNewSMS.pending, (state) => {
        state.scheduledStatus = "loading";
      })
      .addCase(scheduleNewSMS.rejected, (state, action) => {
        state.scheduledStatus = "failed";
        state.scheduledError = action.payload as ErrorResponse;
      })

      .addCase(updateScheduledSMS.pending, (state) => {
        state.scheduledStatus = "loading";
      })
      .addCase(updateScheduledSMS.rejected, (state, action) => {
        state.scheduledStatus = "failed";
        state.scheduledError = action.payload as ErrorResponse;
      })
      .addCase(sendSMS.pending, (state) => {
        state.status = "loading";
      })
      .addCase(sendSMS.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(sendSMS.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as ErrorResponse;
      })
      .addCase(updateSMSSettings.pending, (state) => {
        state.settings.status = "loading";
      })
      .addCase(updateSMSSettings.fulfilled, (state, action: PayloadAction<UpdateSMSSettingsResponse>) => {
        state.settings.status = "succeeded";
        if (action.payload.data) {
          state.settings.data = {
            ...(state.settings.data || {}),
            ...action.payload.data
          };
        }
        state.settings.error = null;
      })
      .addCase(updateSMSSettings.rejected, (state, action) => {
        state.settings.status = "failed";
        state.settings.error = action.payload as ErrorResponse;
      })
      .addCase(resetSMSSettings.pending, (state) => {
        state.settings.status = "loading";
      })
      .addCase(resetSMSSettings.fulfilled, (state, action: PayloadAction<ResetSMSSettingsApiResponse>) => {
        state.settings.status = "succeeded";
        state.settings.data = {
          ...state.settings.data,
          ...action.payload.data
        };
        state.settings.error = null;
      })
      .addCase(resetSMSSettings.rejected, (state, action) => {
        state.settings.status = "failed";
        state.settings.error = action.payload as ErrorResponse;
      })
      .addCase(getAllUsers.pending, (state) => {
        state.users.status = "loading";
      })
      .addCase(getAllUsers.fulfilled, (state, action) => {
        state.users.status = "succeeded";
        state.users.data = action.payload;
        state.users.error = null;
      })
      .addCase(getAllUsers.rejected, (state, action: PayloadAction<ErrorResponse | undefined>) => {
        state.users.status = "failed";
        state.users.error = action.payload || {
          message: "Failed to fetch users"
        };
      })
      .addCase(updateContactTag.pending, (state) => {
        state.status = "loading";
      })
      .addCase(updateContactTag.fulfilled, (state) => {
        state.status = "succeeded";
        showToast("Contact tags updated successfully", "success");
      })
      .addCase(updateContactTag.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as ErrorResponse;
        showToast("Failed to update contact tags", "error");
      });
  },
});

export const {
  clearError,
  clearStatus,
  clearSelectedMessage,
  clearSelectedScheduledMessage,
  clearConversationsError,
  clearSelectedTemplate,
  clearScheduledError,
  clearSettingsError,
} = smsSlice.actions;

export default smsSlice.reducer;
