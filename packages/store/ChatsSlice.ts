import { User } from "@rofodio/types/auth";
import {
  ChatState,
  FetchChannelAttachmentsParams,
  FetchDirectAttachmentsParams,
  FetchGroupAttachmentsParams,
  PinMessageParams,
  UnpinMessageParams,
  UpdateMessagePayload,
  EditGroupParams,
  EditChannelParams,
  ChatData,
  MessageInfo,
  Message,
  Channel,
  Group,
} from "@rofodio/types/messages";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";

/// <reference types="vite/client" />

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}`;

const getAuthHeaders = () => {
  const token = Cookies.get("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

export const fetchMessageById = async (messageId: string) => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/messages/${messageId}`,
      getAuthHeaders()
    );
    return response.data;
  } catch (error) {
    return error || "An error occurred";
  }
};

export const fetchChannelById = createAsyncThunk<any, string>(
  "chats/fetchChannelById",
  async (channelId, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/channels/${channelId}`,
        getAuthHeaders()
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  }
);

export const fetchGroupById = createAsyncThunk<any, string>(
  "chats/fetchGroupById",
  async (groupId, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/channels/${groupId}`,
        getAuthHeaders()
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  }
);

export const fetchChannels = createAsyncThunk(
  "chats/fetchChannels",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/channels/all?type=channel`,
        getAuthHeaders()
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  }
);

export const fetchGroups = createAsyncThunk(
  "chats/fetchGroups",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/channels/all?type=group`,
        getAuthHeaders()
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  }
);

export const fetchChannelAttachments = createAsyncThunk(
  "chats/fetchChannelMessages",
  async (
    {
      channelId,
      page = 1,
      limit = 5,
      fetchAttachments = true,
    }: FetchChannelAttachmentsParams,
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/messages/channel/${channelId}?page=${page}&limit=${limit}${
          fetchAttachments ? "&attachments=true" : ""
        }`,
        getAuthHeaders()
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  }
);

export const fetchGroupAttachments = createAsyncThunk(
  "chats/fetchGroupMessages",
  async (
    {
      groupId,
      page = 1,
      limit = 20,
      fetchAttachments = true,
    }: FetchGroupAttachmentsParams,
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/messages/group/${groupId}?page=${page}&limit=${limit}${
          fetchAttachments ? "&attachments=true" : ""
        }`,
        getAuthHeaders()
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  }
);

export const fetchDirectAttachments = createAsyncThunk(
  "chats/fetchDirectMessages",
  async (
    {
      otherUserId,
      page = 1,
      limit = 20,
      fetchAttachments = true,
    }: FetchDirectAttachmentsParams,
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/messages/dm/${otherUserId}?page=${page}&limit=${limit}${
          fetchAttachments ? "&attachments=true" : ""
        }`,
        getAuthHeaders()
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  }
);

export const updateMessage = createAsyncThunk(
  "chats/updateMessage",
  async (
    { messageId, updateData }: UpdateMessagePayload,
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.patch(
        `${API_BASE_URL}/messages/${messageId}`,
        updateData,
        getAuthHeaders()
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  }
);

export const deleteMessage = createAsyncThunk(
  "chats/deleteMessage",
  async (messageId: string, { rejectWithValue, getState }) => {
    try {
      await axios.delete(
        `${API_BASE_URL}/messages/${messageId}`,
        getAuthHeaders()
      );
      // @ts-expect-error Property 'chats' may not exist on RootState
      const { activeChat } = getState().chats;
      // Return both messageId and activeChat info for the reducer to handle
      return {
        messageId,
        chatType: activeChat.type,
        chatId: activeChat.id,
      };
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  }
);

export const createChannel = createAsyncThunk<any, any>(
  "chats/createChannel",
  async (channelData, { rejectWithValue, dispatch }) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/channels/`,
        channelData,
        getAuthHeaders()
      );
      dispatch(
        setActiveChatAndSync({
          type: "channel",
          id: `${response.data._id}`,
          name: response.data.name,
          members: response.data.members,
        }) as any
      );
      dispatch(fetchChannels());
      return response.data;
    } catch (error: any) {
      console.log(error);
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  }
);

export const createGroup = createAsyncThunk<any, any>(
  "chats/createGroup",
  async (groupData, { rejectWithValue, dispatch }) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/channels?type=group`,
        groupData,
        getAuthHeaders()
      );
      dispatch(
        setActiveChatAndSync({
          type: "group",
          id: `${response.data._id}`,
          name: response.data.name,
          members: response.data.members,
        }) as any
      );
      dispatch(fetchGroups());
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || "An error occurred");
    }
  }
);

export const updateChannel = createAsyncThunk(
  "chats/updateChannel",
  async ({ channelId, name }: EditChannelParams, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/channels/${channelId}`,
        { name },
        getAuthHeaders()
      );
      return { ...response.data, type: "channel" };
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const deleteChannel = createAsyncThunk<any, string>(
  "chats/deleteChannel",
  async (channelId, { rejectWithValue }) => {
    try {
      await axios.delete(
        `${API_BASE_URL}/channels/${channelId}`,
        getAuthHeaders()
      );
      return { channelId, type: "channel" };
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const addChannelMembers = createAsyncThunk(
  "chats/addChannelMembers",
  async ({ channelId, members }: EditChannelParams, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/channels/${channelId}/add-members`,
        { members },
        getAuthHeaders()
      );
      return { ...response.data, type: "channel" };
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const removeChannelMembers = createAsyncThunk(
  "chats/removeChannelMembers",
  async ({ channelId, members }: EditChannelParams, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/channels/${channelId}/remove-members`,
        { members },
        getAuthHeaders()
      );
      return { ...response.data, type: "channel" };
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

// New group actions
export const updateGroup = createAsyncThunk(
  "chats/updateGroup",
  async ({ groupId, name }: EditGroupParams, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/channels/${groupId}`,
        { name },
        getAuthHeaders()
      );
      return { ...response.data, type: "group" };
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const deleteGroup = createAsyncThunk<any, string>(
  "chats/deleteGroup",
  async (groupId, { rejectWithValue }) => {
    try {
      await axios.delete(
        `${API_BASE_URL}/channels/${groupId}`,
        getAuthHeaders()
      );
      return { groupId, type: "group" };
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const addGroupMembers = createAsyncThunk(
  "chats/addGroupMembers",
  async (groupData: EditGroupParams, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/channels/${groupData.groupId}/add-members`,
        {
          members: groupData.members,
        },
        getAuthHeaders()
      );
      return { ...response.data, type: "group" };
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const removeGroupMembers = createAsyncThunk(
  "chats/removeGroupMembers",
  async (groupData: EditGroupParams, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${API_BASE_URL}/channels/${groupData.groupId}/remove-members`,
        { members: groupData.members },
        getAuthHeaders()
      );
      return { ...response.data, type: "group" };
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

export const syncNotificationsWithLocalStorage = createAsyncThunk(
  "chats/syncNotificationsWithLocalStorage",
  async (notifications: any | null = null, { getState }) => {
    if (notifications) {
      localStorage.setItem(
        "messagesNotifications",
        JSON.stringify(notifications)
      );
      return notifications;
    }
    // @ts-expect-error Property 'chats' may not exist on RootState
    const { messagesNotifications } = getState().chats;
    localStorage.setItem(
      "messagesNotifications",
      JSON.stringify(messagesNotifications)
    );
    return messagesNotifications;
  }
);

export const setActiveChatAndSync = createAsyncThunk<
  any, // Return type
  ChatData, // Argument type
  {
    state: any; // this was rootstate
    dispatch: any; // Ensuring correct AppDispatch type this was app dispatch
  }
>("chats/setActiveChatAndSync", async (chatData, { dispatch, getState }) => {
  dispatch(setActiveChat(chatData));
  const { messagesNotifications } = getState().chats;
  localStorage.setItem(
    "messagesNotifications",
    JSON.stringify(messagesNotifications)
  );
  return messagesNotifications;
});

export const pinMessage = createAsyncThunk(
  "chats/pinMessage",
  async ({ messageId, duration }: PinMessageParams, { rejectWithValue }) => {
    try {
      await axios.patch(
        `${API_BASE_URL}/messages/${messageId}`,
        {
          pinned: duration,
        },
        getAuthHeaders()
      );
      return { success: true, messageId, duration };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to pin message"
      );
    }
  }
);

export const unpinMessage = createAsyncThunk(
  "chats/unpinMessage",
  async (messageData: UnpinMessageParams, { rejectWithValue }) => {
    try {
      await axios.patch(
        `${API_BASE_URL}/messages/${messageData.messageId}`,
        {
          pinned: 0,
        },
        getAuthHeaders()
      );
      return { success: true, messageId: messageData.messageId };
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to unpin message"
      );
    }
  }
);

const initialState: ChatState = {
  channels: { list: [], isLoading: false, error: null },
  groups: { list: [], isLoading: false, error: null },
  messages: {
    channel: {},
    // channelId:{messages:[] , pinnedMessages: [] ,isLoading:false,error:null,pagination:{currentPage,messagesPerPage,totalMessages,totalPages}, reachedEnd: false }
    group: {},
    // groupId:{messages:[] , pinnedMessages: [] ,isLoading:false,error:null,pagination:{currentPage,messagesPerPage,totalMessages,totalPages}, reachedEnd: false }
    dm: {},
    // `${userId1}-${userId2}`:{messages:[] , pinnedMessages: [] ,isLoading:false,error:null,pagination:{currentPage,messagesPerPage,totalMessages,totalPages}, reachedEnd: false }
  },
  chatLoadInfo: {
    channel: {}, // channelId: { lastLoadedPage: number, fullyLoaded: boolean }
    group: {}, // groupId: { lastLoadedPage: number, fullyLoaded: boolean }
    dm: {}, // otherUserId: { lastLoadedPage: number, fullyLoaded: boolean }
  },
  attachments: {
    channel: {},
    group: {},
    dm: {},
  },
  attachmentsLoadInfo: {
    channel: {}, // channelId: { lastLoadedPage: number, fullyLoaded: boolean }
    group: {}, // groupId: { lastLoadedPage: number, fullyLoaded: boolean }
    dm: {}, // otherUserId: { lastLoadedPage: number, fullyLoaded: boolean }
  },
  activeChat: {
    type: null,
    id: null,
    members: [],
    name: "",
  },
  searchTerm: "",
  messagesNotifications: {
    channel: [],
    group: [],
    dm: [],
  },
};

const chatsSlice = createSlice({
  name: "chats",
  initialState,
  reducers: {
    setActiveChat: (state, action) => {
      console.log(state);
      if (action.payload?.type === "reset") {
        // state.activeChat = initialState.activeChat;
        // state.chatLoadInfo = initialState.chatLoadInfo;
        return initialState;
      }
      if (!action.payload || !action.payload.type || !action.payload.id) {
        return;
      }
      state.activeChat = action.payload;
      let chatList: Channel[] | Group[];
      if (action.payload.type === "channel") {
        chatList = state.channels.list;
      } else if (action.payload.type === "group") {
        chatList = state.groups.list;
      } else {
        chatList = [];
      }

      if (chatList) {
        const chat = chatList.find((item) => item._id === action.payload.id);
        if (chat) {
          state.activeChat.members = chat.members || [];
          state.activeChat.name = chat.name || "__";
        }
      } else {
        state.activeChat.members = [];
      }

      // Remove the chat from messagesNotifications when it becomes active
      const chatType = action.payload
        .type as keyof typeof state.messagesNotifications;
      if (
        chatType in state.messagesNotifications &&
        state.messagesNotifications[chatType].includes(action.payload.id)
      ) {
        state.messagesNotifications[chatType] = state.messagesNotifications[
          chatType
        ].filter((id) => id !== action.payload.id);
      }
    },
    setSearchTerm: (state, action) => {
      state.searchTerm = action.payload;
    },
    resetReachedEnd: (state, action) => {
      const { chatType, chatId } = action.payload;
      const validChatType = chatType as keyof typeof state.messages;
      if (
        validChatType === "channel" ||
        validChatType === "group" ||
        validChatType === "dm"
      ) {
        if (state.messages[validChatType][chatId]) {
          state.messages[validChatType][chatId].reachedEnd = false;
        }
      }
    },
    addNewMessage: (state, action) => {
      const message = action.payload;
      let chatType = "";
      let chatId = "";
      const myId = JSON.parse(window.localStorage.getItem("user") || "{}")?.id;

      if (message.type == "channel") {
        chatType = "channel";
        chatId = message.channelId;
      } else if (message.type == "group") {
        chatType = "group";
        chatId = message.groupId;
      } else if (message.type == "dm") {
        chatType = "dm";

        if (myId == message.receiverId && myId == message.senderId._id) {
          chatId = message.roomId;
        } else {
          chatId = message.roomId;
        }
      }

      // if it is the first message ever in the chat
      const validChatType = chatType as keyof typeof state.messages;
      if (validChatType && !state.messages[validChatType][chatId]) {
        state.messages[validChatType][chatId] = {
          messages: [],
          pinnedMessages: [],
          isLoading: false,
          error: null,
          pagination: {},
        };
      }

      // Add the new message to the beginning of the array
      if (
        validChatType === "channel" ||
        validChatType === "group" ||
        validChatType === "dm"
      ) {
        if (state.messages[validChatType][chatId]) {
          state.messages[validChatType][chatId].messages.unshift(message);
        }
      }
      // Update pagination info if it exists
      if (
        (validChatType === "channel" ||
          validChatType === "group" ||
          validChatType === "dm") &&
        state.messages[validChatType][chatId]?.pagination &&
        "totalMessages" in state.messages[validChatType][chatId].pagination
      ) {
        (
          state.messages[validChatType][chatId].pagination as {
            totalMessages: number;
          }
        ).totalMessages += 1;
      }
    },
    setMessages: (state, action) => {
      const { conversationType, conversationId, messages, pagination } =
        action.payload;
      const page = pagination.page;
      const limit = pagination.limit;

      const validConversationType =
        conversationType as keyof typeof state.messages;

      if (!state.messages[validConversationType]) {
        state.messages[validConversationType] = {};
      }

      if (!state.messages[validConversationType][conversationId]) {
        state.messages[validConversationType][conversationId] = {
          messages: [],
          pinnedMessages: [],
          isLoading: false,
          error: null,
          pagination: {},
        };
      }

      if (!state.chatLoadInfo[validConversationType]) {
        state.chatLoadInfo[validConversationType] = {};
      }

      if (
        validConversationType &&
        !state.chatLoadInfo[validConversationType][conversationId]
      ) {
        state.chatLoadInfo[validConversationType][conversationId] = {
          lastLoadedPage: 0,
          fullyLoaded: false,
        };
      }

      const conversationMessages =
        state.messages[validConversationType][conversationId];
      const chatInfo =
        state.chatLoadInfo[validConversationType][conversationId];

      if (page === 1) {
        // Replace all existing messages with the new ones
        conversationMessages.messages = messages;
        chatInfo.lastLoadedPage = 1;
        chatInfo.fullyLoaded = false;
      } else {
        // Append new messages for any page other than 1
        conversationMessages.messages = [
          ...conversationMessages.messages,
          ...messages,
        ];
        chatInfo.lastLoadedPage = page;
      }

      conversationMessages.isLoading = false;
      conversationMessages.error = null;
      conversationMessages.pagination = pagination;

      if (messages.length < limit) {
        chatInfo.fullyLoaded = true;
      }
    },
    setPinnedMessages: (state, action) => {
      const { conversationType, conversationId, pinnedMessages } =
        action.payload;
      const validConversationType =
        conversationType as keyof typeof state.messages;

      state.messages[validConversationType][conversationId] = {
        ...state.messages[validConversationType][conversationId],
        pinnedMessages,
      };
    },
    initializeNotifications: (state, action) => {
      state.messagesNotifications = action.payload;
    },
    addChatNotification: (state, action) => {
      const { chatType, chatId } = action.payload;
      const validChatType = chatType as keyof typeof state.messages;

      // Initialize the array if it doesn't exist
      // @ts-expect-error ignore for now
      if (!state.messagesNotifications[chatType]) {
        // @ts-expect-error ignore for now
        state.messagesNotifications[chatType] = [];
      }

      if (!state?.messagesNotifications[validChatType][chatId]) {
        state?.messagesNotifications[validChatType].push(chatId);
      } else {
        // @ts-expect-error ignore for now
        state.messagesNotifications[chatType][chatId]++;
      }
    },
    updateMessagesDelivered: (state, action) => {
      const { messages, users } = action.payload;

      messages.forEach(({ messageId, chatId, chatType }: MessageInfo) => {
        const validChatType = chatType as keyof typeof state.messages;

        // Find and update the message in the appropriate chat
        if (state.messages[validChatType][chatId]) {
          const messageIndex = state.messages[validChatType][
            chatId
          ].messages.findIndex((msg) => msg.id === messageId);
          if (messageIndex !== -1) {
            const message =
              state.messages[validChatType][chatId].messages[messageIndex];
            if (!message.received) {
              message.received = [];
            }
            // Add new users who received the message
            users.forEach((user: User) => {
              if (!message.received.some((r) => r.userId === user._id)) {
                message.received.push({
                  userId: user?._id || "",
                  receivedAt: new Date().toISOString(),
                });
              }
            });
          }
        }
      });
    },
    updateMessagesSeen: (state, action) => {
      const { messages, users } = action.payload;

      messages.forEach(({ messageId, chatId, chatType }: MessageInfo) => {
        const validChatType = chatType as keyof typeof state.messages;

        // Find and update the message in the appropriate chat
        if (state.messages[validChatType][chatId]) {
          const messageIndex = state.messages[validChatType][
            chatId
          ].messages.findIndex((msg) => msg.id === messageId);
          if (messageIndex !== -1) {
            const message =
              state.messages[validChatType][chatId].messages[messageIndex];

            // Add new users who seen the message
            users.forEach((user: User) => {
              if (!message.seen.some((r) => r.userId === user._id)) {
                message.seen.push({
                  userId: user?._id || "",
                  seenAt: new Date().toISOString(),
                });
              }
            });
          }
        }
      });
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Channels
      .addCase(fetchChannels.pending, (state) => {
        state.channels.isLoading = true;
        state.channels.error = null;
      })
      .addCase(fetchChannels.fulfilled, (state, action) => {
        state.channels.list = action.payload.results;
        state.channels.isLoading = false;
      })
      .addCase(fetchChannels.rejected, (state, action) => {
        state.channels.isLoading = false;
        state.channels.error =
          (action.payload as string) || action.error.message || null;
      })

      // Fetch Groups
      .addCase(fetchGroups.pending, (state) => {
        state.groups.isLoading = true;
        state.groups.error = null;
      })
      .addCase(fetchGroups.fulfilled, (state, action) => {
        state.groups.list = action.payload.results;
        state.groups.isLoading = false;
      })
      .addCase(fetchGroups.rejected, (state, action) => {
        state.groups.isLoading = false;
        state.groups.error =
          (action.payload as string) || action.error.message || null;
      })

      // Create Channel and Group
      .addCase(createChannel.fulfilled, (state, action) => {
        state.channels.list.push(action.payload);
      })
      .addCase(createGroup.fulfilled, (state, action) => {
        state.groups.list.push(action.payload);
      })

      .addCase(updateChannel.fulfilled, (state, action) => {
        const index = state.channels.list.findIndex(
          (c) => c._id === action.payload._id
        );
        if (index !== -1) {
          state.channels.list[index] = action.payload;
        }
      })
      .addCase(deleteChannel.fulfilled, (state, action) => {
        state.channels.list = state.channels.list.filter(
          (c) => c._id !== action.payload.channelId
        );
      })
      .addCase(addChannelMembers.fulfilled, (state, action) => {
        const index = state.channels.list.findIndex(
          (c) => c._id === action.payload._id
        );
        if (index !== -1) {
          state.channels.list[index] = action.payload;
        }
        // Update [activeChat] if it's the current channel
        if (
          state.activeChat.type === "channel" &&
          state.activeChat.id === action.payload._id
        ) {
          state.activeChat = { ...state.activeChat, ...action.payload };
        }
      })
      .addCase(removeChannelMembers.fulfilled, (state, action) => {
        const index = state.channels.list.findIndex(
          (c) => c._id === action.payload._id
        );
        if (index !== -1) {
          state.channels.list[index] = action.payload;
        }
        // Update activeChat if it's the current channel
        if (
          state.activeChat.type === "channel" &&
          state.activeChat.id === action.payload._id
        ) {
          state.activeChat = { ...state.activeChat, ...action.payload };
        }
      })

      // Group cases
      .addCase(updateGroup.fulfilled, (state, action) => {
        const index = state.groups.list.findIndex(
          (g: Group) => g._id === action.payload._id
        );
        if (index !== -1) {
          state.groups.list[index] = action.payload;
        }
      })
      .addCase(deleteGroup.fulfilled, (state, action) => {
        state.groups.list = state.groups.list.filter(
          (g: any) => g._id !== action.payload.groupId
        );
      })
      .addCase(addGroupMembers.fulfilled, (state, action) => {
        const index = state.groups.list.findIndex(
          (g: Group) => g._id === action.payload._id
        );
        if (index !== -1) {
          state.groups.list[index] = action.payload;
        }
        // Update activeChat if it's the current group
        if (
          state.activeChat.type === "group" &&
          state.activeChat.id === action.payload._id
        ) {
          state.activeChat = { ...state.activeChat, ...action.payload };
        }
      })
      .addCase(removeGroupMembers.fulfilled, (state, action) => {
        const index = state.groups.list.findIndex(
          (g: Group) => g._id === action.payload._id
        );
        if (index !== -1) {
          state.groups.list[index] = action.payload;
        }
        // Update activeChat if it's the current group
        if (
          state.activeChat.type === "group" &&
          state.activeChat.id === action.payload._id
        ) {
          state.activeChat = { ...state.activeChat, ...action.payload };
        }
      })

      // Handle fetchChannelAttachments
      .addCase(fetchChannelAttachments.pending, (state, action) => {
        const { channelId } = action.meta.arg;
        if (!state.attachments.channel[channelId]) {
          state.attachments.channel[channelId] = {
            attachments: [],
            isLoading: true,
            error: null,
            pagination: {},
          };
        } else {
          state.attachments.channel[channelId].isLoading = true;
          state.attachments.channel[channelId].error = null;
        }
      })
      .addCase(fetchChannelAttachments.fulfilled, (state, action) => {
        const { channelId } = action.meta.arg;
        const { messages, pagination } = action.payload;
        const { page, limit } = action.meta.arg;

        if (!state.attachments.channel[channelId]) {
          state.attachments.channel[channelId] = {
            attachments: [],
            isLoading: false,
            error: null,
            pagination: {},
          };
        }

        if (!state.attachmentsLoadInfo.channel[channelId]) {
          state.attachmentsLoadInfo.channel[channelId] = {
            lastLoadedPage: 0,
            fullyLoaded: false,
          };
        }

        const channelAttachments = state.attachments.channel[channelId];
        const loadInfo = state.attachmentsLoadInfo.channel[channelId];

        const newAttachments = messages.flatMap((message: Message) =>
          message.attachments
            ? message.attachments.map((attachment: string) => ({
                url: attachment,
                messageId: message.id,
                senderId: message.senderId,
                createdAt: message.timestamp,
              }))
            : []
        );

        if (page === 1) {
          channelAttachments.attachments = newAttachments;
          loadInfo.lastLoadedPage = 1;
          loadInfo.fullyLoaded = false;
        } else {
          channelAttachments.attachments = [
            ...(channelAttachments.attachments || []),
            ...newAttachments,
          ];
          loadInfo.lastLoadedPage = page || 1;
        }

        channelAttachments.isLoading = false;
        channelAttachments.pagination = pagination;

        if (limit && messages.length < limit) {
          loadInfo.fullyLoaded = true;
        }
      })
      .addCase(fetchChannelAttachments.rejected, (state, action) => {
        const { channelId } = action.meta.arg;
        if (state.attachments.channel[channelId]) {
          state.attachments.channel[channelId].isLoading = false;
          state.attachments.channel[channelId].error =
            action.payload || action.error.message;
        }
      })

      // Handle fetchGroupAttachments
      .addCase(fetchGroupAttachments.pending, (state, action) => {
        const { groupId } = action.meta.arg;
        if (!state.attachments.group[groupId]) {
          state.attachments.group[groupId] = {
            attachments: [],
            isLoading: true,
            error: null,
            pagination: {},
          };
        } else {
          state.attachments.group[groupId].isLoading = true;
          state.attachments.group[groupId].error = null;
        }
      })
      .addCase(fetchGroupAttachments.fulfilled, (state, action) => {
        const { groupId } = action.meta.arg;
        const { messages, pagination } = action.payload;
        const { page, limit } = action.meta.arg;

        if (!state.attachments.group[groupId]) {
          state.attachments.group[groupId] = {
            attachments: [],
            isLoading: false,
            error: null,
            pagination: {},
          };
        }

        if (!state.attachmentsLoadInfo.group[groupId]) {
          state.attachmentsLoadInfo.group[groupId] = {
            lastLoadedPage: 0,
            fullyLoaded: false,
          };
        }

        const groupAttachments = state.attachments.group[groupId];
        const loadInfo = state.attachmentsLoadInfo.group[groupId];

        const newAttachments = messages.flatMap((message: Message) =>
          message.attachments
            ? message.attachments.map((attachment) => ({
                url: attachment,
                messageId: message.id,
                senderId: message.senderId,
                createdAt: message.timestamp,
              }))
            : []
        );

        if (page === 1) {
          groupAttachments.attachments = newAttachments;
          loadInfo.lastLoadedPage = 1;
          loadInfo.fullyLoaded = false;
        } else {
          groupAttachments.attachments = [
            ...(groupAttachments.attachments || []),
            ...newAttachments,
          ];
          loadInfo.lastLoadedPage = page || 1;
        }

        groupAttachments.isLoading = false;
        groupAttachments.pagination = pagination;

        if (limit && messages.length < limit) {
          loadInfo.fullyLoaded = true;
        }
      })
      .addCase(fetchGroupAttachments.rejected, (state, action) => {
        const { groupId } = action.meta.arg;
        if (state.attachments.group[groupId]) {
          state.attachments.group[groupId].isLoading = false;
          state.attachments.group[groupId].error =
            action.payload || action.error.message;
        }
      })

      // Handle fetchDirectAttachments
      .addCase(fetchDirectAttachments.pending, (state, action) => {
        const { otherUserId } = action.meta.arg;
        const signedUser = JSON.parse(
          window.localStorage.getItem("user") || ""
        );
        const signedUserId = signedUser ? signedUser?.id : null;
        if (!signedUserId) return;
        const dmId = `dm_${signedUserId}_${otherUserId}`;

        if (!state.attachments.dm[dmId]) {
          state.attachments.dm[dmId] = {
            attachments: [],
            isLoading: true,
            error: null,
            pagination: {},
          };
        } else {
          state.attachments.dm[dmId].isLoading = true;
          state.attachments.dm[dmId].error = null;
        }
      })
      .addCase(fetchDirectAttachments.fulfilled, (state, action) => {
        const { otherUserId } = action.meta.arg;
        const { messages, pagination } = action.payload;
        const { page, limit } = action.meta.arg;
        const signedUser = JSON.parse(
          window.localStorage.getItem("user") || ""
        );
        const signedUserId = signedUser ? signedUser?.id : null;
        if (!signedUserId) return;
        const dmId = `dm_${signedUserId}_${otherUserId}`;

        if (!state.attachments.dm[dmId]) {
          state.attachments.dm[dmId] = {
            attachments: [],
            isLoading: false,
            error: null,
            pagination: {},
          };
        }

        if (!state.attachmentsLoadInfo.dm[dmId]) {
          state.attachmentsLoadInfo.dm[dmId] = {
            lastLoadedPage: 0,
            fullyLoaded: false,
          };
        }

        const dmAttachments = state.attachments.dm[dmId];
        const loadInfo = state.attachmentsLoadInfo.dm[dmId];

        const newAttachments = messages.flatMap((message: Message) =>
          message.attachments
            ? message.attachments.map((attachment) => ({
                url: attachment,
                messageId: message.id,
                senderId: message.senderId,
                createdAt: message.timestamp,
              }))
            : []
        );

        if (page === 1) {
          dmAttachments.attachments = newAttachments;
          loadInfo.lastLoadedPage = 1;
          loadInfo.fullyLoaded = false;
        } else {
          dmAttachments.attachments = [
            ...(dmAttachments.attachments || []),
            ...newAttachments,
          ];
          loadInfo.lastLoadedPage = page || 1;
        }

        dmAttachments.isLoading = false;
        dmAttachments.pagination = pagination;

        if (limit && messages.length < limit) {
          loadInfo.fullyLoaded = true;
        }
      })
      .addCase(fetchDirectAttachments.rejected, (state, action) => {
        const { otherUserId } = action.meta.arg;
        const signedUser = JSON.parse(
          window.localStorage.getItem("user") || ""
        );
        const signedUserId = signedUser ? signedUser?.id : null;
        if (!signedUserId) return;
        const dmId = `dm_${signedUserId}_${otherUserId}`;

        if (state.attachments.dm[dmId]) {
          state.attachments.dm[dmId].isLoading = false;
          state.attachments.dm[dmId].error =
            action.payload || action.error.message;
        }
      })

      // Fetch Channel By Id
      .addCase(fetchChannelById.pending, (state) => {
        state.channels.isLoading = true;
        state.channels.error = null;
      })
      .addCase(fetchChannelById.fulfilled, (state, action) => {
        // Update in channels list
        const index = state.channels.list.findIndex(
          (channel) => channel._id === action.payload._id
        );
        if (index !== -1) {
          state.channels.list[index] = action.payload;
        }
        // Update activeChat if this is the current channel
        if (
          state.activeChat.type === "channel" &&
          state.activeChat.id === action.payload._id
        ) {
          state.activeChat = { ...state.activeChat, ...action.payload };
        }
        state.channels.isLoading = false;
      })
      .addCase(fetchChannelById.rejected, (state, action) => {
        state.channels.isLoading = false;
        state.channels.error =
          (action.payload as string) || action.error.message || null;
      })

      // Fetch Group By Id
      .addCase(fetchGroupById.pending, (state) => {
        state.groups.isLoading = true;
        state.groups.error = null;
      })
      .addCase(fetchGroupById.fulfilled, (state, action) => {
        // Update in groups list
        const index = state.groups.list.findIndex(
          (group: Group) => group._id === action.payload._id
        );
        if (index !== -1) {
          state.groups.list[index] = action.payload;
        }
        // Update activeChat if this is the current group
        if (
          state.activeChat.type === "group" &&
          state.activeChat.id === action.payload._id
        ) {
          state.activeChat = { ...state.activeChat, ...action.payload };
        }
        state.groups.isLoading = false;
      })
      .addCase(fetchGroupById.rejected, (state, action) => {
        state.groups.isLoading = false;
        state.groups.error =
          (action.payload as string) || action.error.message || null;
      })

      // Handle setActiveChatAndSync
      .addCase(setActiveChatAndSync.fulfilled, (state, action) => {
        // This case is just to ensure the state is in sync with what's in localStorage
        state.messagesNotifications = action.payload;
      })

      // Handle syncNotificationsWithLocalStorage
      .addCase(syncNotificationsWithLocalStorage.fulfilled, (state, action) => {
        // This case is to ensure the state is in sync with what's in localStorage
        state.messagesNotifications = action.payload;
      })

      // Handle deleteMessage
      .addCase(deleteMessage.fulfilled, (state, action) => {
        const { messageId, chatType, chatId } = action.payload;

        // Check if the chat exists in state
        const validChatType = chatType as keyof typeof state.messages;
        if (validChatType && state.messages[validChatType]?.[chatId]) {
          // Filter out the deleted message
          state.messages[validChatType][chatId].messages = state.messages[
            validChatType
          ][chatId].messages.filter((message) => message.id !== messageId);

          // Update pagination count if it exists
          if (
            validChatType === "channel" ||
            validChatType === "group" ||
            validChatType === "dm"
          ) {
            if (
              state.messages[validChatType][chatId]?.pagination &&
              "totalMessages" in
                state.messages[validChatType][chatId].pagination
            ) {
              (
                state.messages[validChatType][chatId].pagination as {
                  totalMessages: number;
                }
              ).totalMessages -= 1;
            }
          }
        }
      })

      // Handle updateMessage
      .addCase(updateMessage.fulfilled, (state, action) => {
        const { id, content } = action.payload;
        const { activeChat } = state;
        const chatType = activeChat.type;
        const chatId = activeChat.id;

        const validChatType = chatType as keyof typeof state.messages;

        // Check if the chat exists in state
        if (chatId && state.messages[validChatType]?.[chatId]) {
          // Find and update the message
          const messageIndex = state.messages[validChatType][
            chatId
          ].messages.findIndex((message: Message) => message.id === id);

          if (messageIndex !== -1) {
            // Update the message content
            state.messages[validChatType][chatId].messages[
              messageIndex
            ].content = content;
          }
        }
      })

      // Handle pinMessage
      .addCase(pinMessage.fulfilled, (state, action) => {
        const { messageId } = action.payload;
        const { activeChat } = state;
        const chatType = activeChat.type as keyof typeof state.messages;
        const chatId = activeChat.id;

        if (
          chatType &&
          chatId &&
          (chatType === "channel" ||
            chatType === "group" ||
            chatType === "dm") &&
          state.messages[chatType]?.[chatId]
        ) {
          // Find the message in messages array
          const message = state.messages[chatType][chatId].messages.find(
            (msg) => msg.id === messageId
          );

          if (message) {
            // Add to pinnedMessages if not already there
            const pinnedMessageIndex = state.messages[chatType][
              chatId
            ].pinnedMessages.findIndex((msg) => msg.id === messageId);

            if (pinnedMessageIndex === -1) {
              state.messages[chatType][chatId].pinnedMessages.push(message);
            }
          }
        }
      })
      .addCase(unpinMessage.fulfilled, (state, action) => {
        const { messageId } = action.payload;
        const { activeChat } = state;
        const chatType = activeChat.type as keyof typeof state.messages;
        const chatId = activeChat.id;

        if (chatType && chatId && state.messages[chatType]?.[chatId]) {
          // Remove from pinnedMessages array
          state.messages[chatType][chatId].pinnedMessages = state.messages[
            chatType
          ][chatId].pinnedMessages.filter((msg) => msg.id !== messageId);
        }
      });
  },
});

export const {
  setActiveChat,
  setSearchTerm,
  resetReachedEnd,
  addNewMessage,
  addChatNotification,
  setMessages,
  setPinnedMessages,
  initializeNotifications,
  updateMessagesDelivered,
  updateMessagesSeen,
} = chatsSlice.actions;

export default chatsSlice.reducer;
