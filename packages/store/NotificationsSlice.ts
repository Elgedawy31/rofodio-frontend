import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";
import { NotificationInterface } from "@rofodio/types/notification";

// Define the state interface
interface NotificationsState {
  status: "idle" | "loading" | "succeeded" | "failed";
  loadingStates: Record<string, string>;
  error: string | null;
  notifications: NotificationInterface[];
  notificationsTotalPages: number;
  notificationsTotalCount: number;
}

// Define the initial state
const initialState: NotificationsState = {
  status: "idle",
  loadingStates: {},
  error: null,
  notifications: [],
  notificationsTotalPages: 0,
  notificationsTotalCount: 0,
};

const getAuthHeaders = () => {
  const token = Cookies.get("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Define the response type for getAllNotifications
interface NotificationsResponse {
  data: {
    notifications: NotificationInterface[];
    totalPages: number;
    totalNotifications: number;
  };
}

export const getAllNotifications = createAsyncThunk<
  NotificationsResponse,
  { page: number; limit: number },
  { rejectValue: any }
>(
  "notifications/getAllNotifications",
  async ({ page, limit }, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/notifications?page=${page}&limit=${limit}`,
        getAuthHeaders()
      );
      return response;
    } catch (err: unknown) {
      if (err && typeof err === "object" && "response" in err) {
        const axiosError = err as {
          response?: { data?: any };
          message?: string;
        };
        return rejectWithValue(axiosError.response?.data || axiosError.message);
      }
      return rejectWithValue("An unknown error occurred");
    }
  }
);

export const updateNotificationById = createAsyncThunk<
  NotificationInterface,
  { id: string; update: Partial<NotificationInterface> },
  { rejectValue: any }
>(
  "notifications/updateNotificationById",
  async ({ id, update }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/notifications/status/${id}`,
        update,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: unknown) {
      if (err && typeof err === "object" && "response" in err) {
        const axiosError = err as {
          response?: { data?: any };
          message?: string;
        };
        return rejectWithValue(axiosError.response?.data || axiosError.message);
      }
      return rejectWithValue("An unknown error occurred");
    }
  }
);

export const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Regular notifications cases
      .addCase(updateNotificationById.fulfilled, (state) => {
        state.status = "succeeded";
      })
      .addCase(getAllNotifications.fulfilled, (state, action) => {
        state.notifications = action.payload.data.notifications;
        state.notificationsTotalPages = action.payload.data.totalPages;
        state.notificationsTotalCount = action.payload.data.totalNotifications;
      });
  },
});

export default notificationsSlice.reducer;
