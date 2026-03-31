import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";

import {
  Workspace,
  WorkspaceStatistics,
  SystemNumber,
  SystemNumbersResponse,
  Pagination,
} from "@rofodio/types/workspaces";

interface WorkspaceState {
  workspaces: Workspace[];
  currentWorkspace: Workspace | Record<string, any>;
  workspaceStats: WorkspaceStatistics | Record<string, any>;
  systemNumbers: SystemNumber[];
  status: "idle" | "loading" | "succeeded" | "failed" | "updating";
  assignStatus: "idle" | "loading" | "succeeded" | "failed";
  revokeStatus: "idle" | "loading" | "succeeded" | "failed";
  assignDefaultWorkspaceNumberStatus:
    | "idle"
    | "loading"
    | "succeeded"
    | "failed";
  error: string | null;
  pagination: Pagination;
}

const initialState: WorkspaceState = {
  workspaces: [],
  currentWorkspace: {},
  workspaceStats: {},
  systemNumbers: [],
  status: "idle",
  assignStatus: "idle",
  revokeStatus: "idle",
  assignDefaultWorkspaceNumberStatus: "idle",
  error: null,
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  },
};
const getAuthHeaders = () => {
  const token = Cookies.get("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Create Workspace
export const createWorkspace = createAsyncThunk<
  Workspace,
  any,
  { rejectValue: any }
>("workspaces/createWorkspace", async (workspaceData, { rejectWithValue }) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/workspaces`,
      workspaceData,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || "Failed to create workspace");
  }
});

// Get Workspace by ID
export const getWorkspaceById = createAsyncThunk<
  Workspace,
  string | undefined,
  { rejectValue: any }
>("workspaces/getWorkspaceById", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/workspaces/${id}`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || "Failed to fetch workspace");
  }
});

// List Workspaces
export const listWorkspaces = createAsyncThunk<
  Workspace[],
  void,
  { rejectValue: any }
>("workspaces/listWorkspaces", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/workspaces`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || "Failed to fetch workspaces");
  }
});

// Update Workspace
export const updateWorkspace = createAsyncThunk<
  Workspace,
  { id: string | undefined; data: Partial<Workspace> },
  { rejectValue: any }
>("workspaces/updateWorkspace", async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.patch(
      `${import.meta.env.VITE_API_BASE_URL}/workspaces/${id}`,
      data,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || "Failed to update workspace");
  }
});

// Delete Workspace
export const deleteWorkspace = createAsyncThunk<
  { id: string; message: string },
  string,
  { rejectValue: any }
>("workspaces/deleteWorkspace", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.delete(
      `${import.meta.env.VITE_API_BASE_URL}/workspaces/${id}`,
      getAuthHeaders()
    );
    return { id, message: response.data.message };
  } catch (err: any) {
    return rejectWithValue(err.response?.data || "Failed to delete workspace");
  }
});

// Add Member
export const addMember = createAsyncThunk<
  Workspace,
  { workspaceId: string | undefined; userId: string },
  { rejectValue: any }
>(
  "workspaces/addMember",
  async ({ workspaceId, userId }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/workspaces/${workspaceId}/members`,
        { userId },
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data || "Failed to add member to workspace"
      );
    }
  }
);

// Remove Member
export const removeMember = createAsyncThunk<
  Workspace,
  { workspaceId: string | undefined; userId: string },
  { rejectValue: any }
>(
  "workspaces/removeMember",
  async ({ workspaceId, userId }, { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/workspaces/${workspaceId}/members/${userId}`,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data || "Failed to remove member from workspace"
      );
    }
  }
);

// Fetch System Numbers
export const fetchSystemNumbers = createAsyncThunk<
  SystemNumbersResponse,
  { search?: string; page: number; limit: number },
  { rejectValue: any }
>(
  "phoneNumbers/fetchSystemNumbers",
  async ({ search, page, limit }, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/phone/system-numbers?page=${page}&limit=${limit}&search=${
          search || ""
        }`,
        getAuthHeaders()
      );
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data);
    }
  }
);

// Add Phone Number
export const addPhoneNumber = createAsyncThunk<
  Workspace,
  { workspaceId: string; phoneNumber: string },
  { rejectValue: any }
>(
  "workspaces/addPhoneNumber",
  async ({ workspaceId, phoneNumber }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/workspaces/${workspaceId}/phone-numbers`,
        { phoneNumber },
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data || "Failed to add phone number to workspace"
      );
    }
  }
);

// Remove Phone Number
export const removePhoneNumber = createAsyncThunk<
  Workspace,
  { workspaceId: string | undefined; phoneNumber: string },
  { rejectValue: any }
>(
  "workspaces/removePhoneNumber",
  async ({ workspaceId, phoneNumber }, { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/workspaces/${workspaceId}/phone-numbers/${phoneNumber}`,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data || "Failed to remove phone number from workspace"
      );
    }
  }
);

// Get Workspace Statistics
export const getWorkspaceStatistics = createAsyncThunk<
  WorkspaceStatistics,
  string | undefined,
  { rejectValue: any }
>(
  "workspaces/getWorkspaceStatistics",
  async (workspaceId, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/workspaces/${workspaceId}/stats`,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data || "Failed to fetch workspace statistics"
      );
    }
  }
);

// Async thunk for assigning a number to a member
export const assignDefaultWorkspaceNumber = createAsyncThunk<
  any,
  { assignedNumber: string },
  { rejectValue: any }
>(
  "phoneNumbers/assignDefaultWorkspaceNumber",
  async ({ assignedNumber }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/phone/default-number/${assignedNumber}`,
        {},
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data || "Failed to assign number");
    }
  }
);
// Async thunk for assigning a number to a member
export const assignPhoneNumber = createAsyncThunk<
  any,
  { phoneNumber: string; userId: string },
  { rejectValue: any }
>("phoneNumbers/assign", async (body, { rejectWithValue }) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/phone/assign-number`,
      body,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response.data || "Failed to assign number");
  }
});

// Async thunk for revoking a phone number
export const revokePhoneNumber = createAsyncThunk<
  any,
  { phoneNumber: string; userId: string },
  { rejectValue: any }
>("phoneNumbers/revoke", async (body, { rejectWithValue }) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/phone/revoke-number`,
      body,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response.data || "Failed to revoke number");
  }
});

const workspaceSlice = createSlice({
  name: "workspace",
  initialState,
  reducers: {
    setCurrentWorkspace: (state, action: PayloadAction<Workspace>) => {
      state.currentWorkspace = action.payload;
    },
    clearCurrentWorkspace: (state) => {
      state.currentWorkspace = {};
    },
    clearWorkspaceError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Workspace
      .addCase(createWorkspace.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createWorkspace.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.workspaces.push(action.payload);
        state.currentWorkspace = action.payload;
        state.error = null;
      })
      .addCase(createWorkspace.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // Get Workspace by ID
      .addCase(getWorkspaceById.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(getWorkspaceById.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.currentWorkspace = action.payload;
        state.error = null;
      })
      .addCase(getWorkspaceById.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // List Workspaces
      .addCase(listWorkspaces.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(listWorkspaces.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.workspaces = action.payload;
        state.error = null;
      })
      .addCase(listWorkspaces.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // Update Workspace
      .addCase(updateWorkspace.pending, (state) => {
        state.status = "updating";
        state.error = null;
      })
      .addCase(updateWorkspace.fulfilled, (state, action) => {
        state.status = "succeeded";
        const index = state.workspaces.findIndex(
          (workspace) => workspace.id === action.payload.id
        );
        if (index !== -1) {
          state.workspaces[index] = action.payload;
        }
        if (state.currentWorkspace?.id === action.payload.id) {
          state.currentWorkspace = action.payload;
        }
        state.error = null;
      })
      .addCase(updateWorkspace.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // Delete Workspace
      .addCase(deleteWorkspace.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(deleteWorkspace.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.workspaces = state.workspaces.filter(
          (workspace) => workspace.id !== action.payload.id
        );
        if (state.currentWorkspace?.id === action.payload.id) {
          state.currentWorkspace = {};
        }
        state.error = null;
      })
      .addCase(deleteWorkspace.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // Add Member
      .addCase(addMember.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(addMember.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (state.currentWorkspace?.id === action.payload.id) {
          state.currentWorkspace = action.payload;
        }
        const index = state.workspaces.findIndex(
          (workspace) => workspace.id === action.payload.id
        );
        if (index !== -1) {
          state.workspaces[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(addMember.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // Remove Member
      .addCase(removeMember.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(removeMember.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (state.currentWorkspace?.id === action.payload.id) {
          state.currentWorkspace = action.payload;
        }
        const index = state.workspaces.findIndex(
          (workspace) => workspace.id === action.payload.id
        );
        if (index !== -1) {
          state.workspaces[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(removeMember.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // Add Phone Number
      .addCase(addPhoneNumber.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(addPhoneNumber.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (state.currentWorkspace?.id === action.payload.id) {
          state.currentWorkspace = action.payload;
        }
        const index = state.workspaces.findIndex(
          (workspace) => workspace.id === action.payload.id
        );
        if (index !== -1) {
          state.workspaces[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(addPhoneNumber.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // Remove Phone Number
      .addCase(removePhoneNumber.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(removePhoneNumber.fulfilled, (state, action) => {
        state.status = "succeeded";
        if (state.currentWorkspace?.id === action.payload.id) {
          state.currentWorkspace = action.payload;
        }
        const index = state.workspaces.findIndex(
          (workspace) => workspace.id === action.payload.id
        );
        if (index !== -1) {
          state.workspaces[index] = action.payload;
        }
        state.error = null;
      })
      .addCase(removePhoneNumber.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })

      // Get Workspace Statistics
      .addCase(getWorkspaceStatistics.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(getWorkspaceStatistics.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.workspaceStats = action.payload;
        state.error = null;
      })
      .addCase(getWorkspaceStatistics.rejected, (state, action) => {
        // state.status = "failed";
        //    state.error = action.payload;
      })

      // Handle fetchSystemNumbers
      .addCase(fetchSystemNumbers.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchSystemNumbers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.systemNumbers = action.payload.systemNumbers;
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchSystemNumbers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || "Failed to fetch system numbers";
      })
      // Handle assign Default Workspace Number
      .addCase(assignDefaultWorkspaceNumber.pending, (state) => {
        state.assignDefaultWorkspaceNumberStatus = "loading";
        state.error = null;
      })
      .addCase(assignDefaultWorkspaceNumber.fulfilled, (state) => {
        state.assignDefaultWorkspaceNumberStatus = "succeeded";
      })
      .addCase(assignDefaultWorkspaceNumber.rejected, (state, action) => {
        state.assignDefaultWorkspaceNumberStatus = "failed";
        state.error = action.payload || "Failed to assign number";
      })
      // Handle assignPhoneNumber
      .addCase(assignPhoneNumber.pending, (state) => {
        state.assignStatus = "loading";
        state.error = null;
      })
      .addCase(assignPhoneNumber.fulfilled, (state) => {
        state.assignStatus = "succeeded";
      })
      .addCase(assignPhoneNumber.rejected, (state, action) => {
        state.assignStatus = "failed";
        state.error = action.payload || "Failed to assign number";
      })
      // Handle revokePhoneNumber
      .addCase(revokePhoneNumber.pending, (state) => {
        state.revokeStatus = "loading";
        state.error = null;
      })
      .addCase(revokePhoneNumber.fulfilled, (state) => {
        state.revokeStatus = "succeeded";
      })
      .addCase(revokePhoneNumber.rejected, (state, action) => {
        state.revokeStatus = "failed";
        state.error = action.payload || "Failed to revoke number";
      });
  },
});

export const {
  setCurrentWorkspace,
  clearCurrentWorkspace,
  clearWorkspaceError,
} = workspaceSlice.actions;

export default workspaceSlice.reducer;
