import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";
import { FetchedAppointment, FetchedEvent } from "@rofodio/types/calendar";
import { User } from "@rofodio/types/auth";

// Define the state shape
interface EventsState {
  appointments: FetchedAppointment[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: any;
  activeTab: string;
  createStatus: "idle" | "loading" | "succeeded" | "failed";
  updateStatus: "idle" | "loading" | "succeeded" | "failed";
  deleteStatus: "idle" | "loading" | "succeeded" | "failed";
  users: User[];
  usersStatus: "idle" | "loading" | "succeeded" | "failed";
  usersError: any;
  userEvents: FetchedEvent[];
  userEventsStatus: "idle" | "loading" | "succeeded" | "failed";
  userEventsError: any;
}

// Async thunk for fetching appointments
export const fetchAppointments = createAsyncThunk<
  FetchedAppointment[],
  void,
  { rejectValue: any }
>("events/fetchAppointments", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/appointments`,
      {
        headers: {
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
      }
    );
    const appointmentsData = Array.isArray(response.data.data)
      ? response.data.data
      : [];
    return appointmentsData.sort(
      (a: FetchedAppointment, b: FetchedAppointment) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      return rejectWithValue(error.response.data || "An error occurred");
    }
    return rejectWithValue("An error occurred");
  }
});

// Async thunk for creating an appointment
export const createAppointment = createAsyncThunk<
  FetchedAppointment,
  FetchedAppointment,
  { rejectValue: any }
>("events/createAppointment", async (appointmentData, { rejectWithValue }) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/appointments`,
      appointmentData,
      {
        headers: {
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
      }
    );
    return response.data.data;
  } catch (error) {
    return rejectWithValue(
      (error as any).response?.data || "Failed to create appointment"
    );
  }
});

// Async thunk for updating an appointment
export const updateAppointment = createAsyncThunk<
  FetchedAppointment,
  { id: string; appointmentData: FetchedAppointment },
  { rejectValue: any }
>(
  "events/updateAppointment",
  async ({ id, appointmentData }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/appointments/${id}`,
        appointmentData,
        {
          headers: {
            Authorization: `Bearer ${Cookies.get("token")}`,
          },
        }
      );
      return response.data.data;
    } catch (error) {
      return rejectWithValue(
        (error as any).response?.data || "Failed to update appointment"
      );
    }
  }
);

// Async thunk for deleting an appointment
export const deleteAppointment = createAsyncThunk<
  string,
  string,
  { rejectValue: any }
>("events/deleteAppointment", async (id, { rejectWithValue }) => {
  try {
    await axios.delete(
      `${import.meta.env.VITE_API_BASE_URL}/appointments/${id}`,
      {
        headers: {
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
      }
    );
    return id;
  } catch (error) {
    return rejectWithValue(
      (error as any).response?.data || "Failed to delete appointment"
    );
  }
});

// Async thunk for fetching user events
export const fetchUserEvents = createAsyncThunk<
  FetchedEvent[],
  void,
  { rejectValue: any }
>("events/fetchUserEvents", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/events/my-events`,
      {
        headers: {
          Authorization: `Bearer ${Cookies.get("token")}`,
        },
      }
    );
    const eventsData = Array.isArray(response.data) ? response.data : [];
    return eventsData;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      return rejectWithValue(error.response.data || "Failed to fetch events");
    }
    return rejectWithValue("Failed to fetch events");
  }
});

// Async thunk for fetching users
export const fetchUsers = createAsyncThunk<User[], void, { rejectValue: any }>(
  "events/fetchUsers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/users`,
        {
          headers: {
            Authorization: `Bearer ${Cookies.get("token")}`,
          },
        }
      );
      return response.data.map((user: any) => ({
        _id: user.id,
        name: {
          first: user.name?.first || "",
          last: user.name?.last || "",
        },
        email: user.email,
        avatar: user.avatar,
      }));
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        return rejectWithValue(error.response.data || "Failed to fetch users");
      }
      return rejectWithValue("Failed to fetch users");
    }
  }
);

const initialState: EventsState = {
  appointments: [],
  status: "idle",
  error: null,
  activeTab: "today",
  createStatus: "idle",
  updateStatus: "idle",
  deleteStatus: "idle",
  users: [],
  usersStatus: "idle",
  usersError: null,
  userEvents: [],
  userEventsStatus: "idle",
  userEventsError: null,
};

const eventsSlice = createSlice({
  name: "events",
  initialState,
  reducers: {
    setActiveTab: (state, action: PayloadAction<string>) => {
      state.activeTab = action.payload;
    },
    resetError: (state) => {
      state.error = null;
      state.status = "idle";
      state.createStatus = "idle";
      state.updateStatus = "idle";
      state.deleteStatus = "idle";
    },
    resetStatus: (state) => {
      state.status = "idle";
      state.createStatus = "idle";
      state.updateStatus = "idle";
      state.deleteStatus = "idle";
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch appointments cases
      .addCase(fetchAppointments.pending, (state) => {
        state.status = "loading";
      })
      .addCase(
        fetchAppointments.fulfilled,
        (state, action: PayloadAction<FetchedAppointment[]>) => {
          state.status = "succeeded";
          state.appointments = action.payload;
          state.error = null;
        }
      )
      .addCase(fetchAppointments.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // Create appointment cases
      .addCase(createAppointment.pending, (state) => {
        state.createStatus = "loading";
      })
      .addCase(
        createAppointment.fulfilled,
        (state, action: PayloadAction<FetchedAppointment>) => {
          state.createStatus = "succeeded";
          state.appointments.push(action.payload);
          state.appointments.sort(
            (a, b) =>
              new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
          );
          state.error = null;
        }
      )
      .addCase(createAppointment.rejected, (state, action) => {
        state.createStatus = "failed";
        state.error = action.payload;
      })

      // Update appointment cases
      .addCase(updateAppointment.pending, (state) => {
        state.updateStatus = "loading";
      })
      .addCase(
        updateAppointment.fulfilled,
        (state, action: PayloadAction<FetchedAppointment>) => {
          state.updateStatus = "succeeded";
          const index = state.appointments.findIndex(
            (apt) => apt._id === action.payload._id
          );
          if (index !== -1) {
            state.appointments[index] = action.payload;
          }
          state.appointments.sort(
            (a, b) =>
              new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
          );
          state.error = null;
        }
      )
      .addCase(updateAppointment.rejected, (state, action) => {
        state.updateStatus = "failed";
        state.error = action.payload;
      })

      // Delete appointment cases
      .addCase(deleteAppointment.pending, (state) => {
        state.deleteStatus = "loading";
      })
      .addCase(
        deleteAppointment.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.deleteStatus = "succeeded";
          state.appointments = state.appointments.filter(
            (apt) => apt._id !== action.payload
          );
          state.error = null;
        }
      )
      .addCase(deleteAppointment.rejected, (state, action) => {
        state.deleteStatus = "failed";
        state.error = action.payload;
      })
      .addCase(fetchUsers.pending, (state) => {
        state.usersStatus = "loading";
      })
      .addCase(fetchUsers.fulfilled, (state, action: PayloadAction<User[]>) => {
        state.usersStatus = "succeeded";
        state.users = action.payload;
        state.usersError = null;
      })
      .addCase(fetchUsers.rejected, (state, action) => {
        state.usersStatus = "failed";
        state.usersError = action.payload;
      })
      .addCase(fetchUserEvents.pending, (state) => {
        state.userEventsStatus = "loading";
      })
      .addCase(
        fetchUserEvents.fulfilled,
        (state, action: PayloadAction<FetchedEvent[]>) => {
          state.userEventsStatus = "succeeded";
          state.userEvents = action.payload;
          state.userEventsError = null;
        }
      )
      .addCase(fetchUserEvents.rejected, (state, action) => {
        state.userEventsStatus = "failed";
        state.userEventsError = action.payload;
      });
  },
});

// Selectors
export const selectAllAppointments = (state: { events: EventsState }) =>
  state.events.appointments;
export const selectAppointmentById = (
  state: { events: EventsState },
  appointmentId: string
) =>
  state.events.appointments.find(
    (appointment) => appointment._id === appointmentId
  );
export const selectActiveTab = (state: { events: EventsState }) =>
  state.events.activeTab;
export const selectStatus = (state: { events: EventsState }) =>
  state.events.status;
export const selectError = (state: { events: EventsState }) =>
  state.events.error;
export const selectUsers = (state: { events: EventsState }) =>
  state.events.users;
export const selectUsersStatus = (state: { events: EventsState }) =>
  state.events.usersStatus;
export const selectUserEvents = (state: { events: EventsState }) =>
  state.events.userEvents;
export const selectUserEventsStatus = (state: { events: EventsState }) =>
  state.events.userEventsStatus;

export const { setActiveTab, resetError, resetStatus } = eventsSlice.actions;
export default eventsSlice.reducer;
