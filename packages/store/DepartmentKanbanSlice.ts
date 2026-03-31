import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios, { AxiosError } from "axios";
import { Department, DepartmentsKanban } from "@rofodio/types/departments";
import Cookies from "js-cookie";

interface DepartmentsState {
  departments: Department[];
  departmentKanbanBoards: DepartmentsKanban[];
  currentDepartment:
  | DepartmentsKanban
  | Department
  | Record<string, any>
  | null;
  currentDepartmentKanban: DepartmentsKanban | Record<string, any> | null;
  status: "idle" | "loading" | "succeeded" | "failed" | "deleting" | "adding" | "updating";
  error: string | null;
}

const initialState: DepartmentsState = {
  departments: [],
  departmentKanbanBoards: [],
  currentDepartment: {},
  currentDepartmentKanban: {},
  status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

const getAuthHeaders = () => {
  const token = Cookies.get("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Create Department
export const createDepartment = createAsyncThunk<
  Department,
  Record<string, any>,
  { rejectValue: string | Record<string, any> }
>(
  "departments/createDepartment",
  async (departmentData, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/departments`,
        departmentData,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: unknown) {
      const error = err as AxiosError;
      return rejectWithValue(
        error.response?.data || "Failed to create department"
      );
    }
  }
);

// Get All Departments
export const getAllDepartments = createAsyncThunk<
  Department[],
  void,
  { rejectValue: string | Record<string, any> }
>("departments/getAllDepartments", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/departments`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: unknown) {
    const error = err as AxiosError;
    return rejectWithValue(
      error.response?.data || "Failed to fetch departments"
    );
  }
});

// Get Department by ID
export const getDepartmentById = createAsyncThunk<
  Department,
  string,
  { rejectValue: string | Record<string, any> }
>("departments/getDepartmentById", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/departments/${id}`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: unknown) {
    const error = err as AxiosError;
    return rejectWithValue(
      error.response?.data || "Failed to fetch department"
    );
  }
});

// Update Department
export const updateDepartment = createAsyncThunk<
  Department,
  { id: string; data: Record<string, any> },
  { rejectValue: string | Record<string, any> }
>("departments/updateDepartment", async ({ id, data }, { rejectWithValue }) => {
  try {
    const response = await axios.put(
      `${import.meta.env.VITE_API_BASE_URL}/departments/${id}`,
      data,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: unknown) {
    const error = err as AxiosError;
    return rejectWithValue(
      error.response?.data || "Failed to update department"
    );
  }
});

// Delete Department
export const deleteDepartment = createAsyncThunk<
  { id: string; message: string },
  string,
  { rejectValue: string | Record<string, any> }
>("departments/deleteDepartment", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.delete(
      `${import.meta.env.VITE_API_BASE_URL}/departments/${id}`,
      getAuthHeaders()
    );
    return { id, message: response.data.message };
  } catch (err: unknown) {
    const error = err as AxiosError;
    return rejectWithValue(
      error.response?.data || "Failed to delete department"
    );
  }
});

// Get All Department Kanban Boards
export const getAllDepartmentKanbanBoards = createAsyncThunk<
  DepartmentsKanban[],
  void,
  { rejectValue: string | Record<string, any> }
>(
  "departments/getAllDepartmentKanbanBoards",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/departments/kanban/all`,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: unknown) {
      const error = err as AxiosError;
      return rejectWithValue(
        error.response?.data || "Failed to fetch kanban boards"
      );
    }
  }
);

// Get Department Kanban Board
export const getDepartmentKanbanBoard = createAsyncThunk<
  DepartmentsKanban,
  string,
  { rejectValue: string | Record<string, any> }
>(
  "departments/getDepartmentKanbanBoard",
  async (departmentId, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL
        }/departments/kanban/${departmentId}`,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: unknown) {
      const error = err as AxiosError;
      return rejectWithValue(
        error.response?.data || "Failed to fetch kanban board"
      );
    }
  }
);

// Update Project Department Stage
export const updateProjectDepartmentStage = createAsyncThunk<
  any, // Using 'any' here as the response type isn't clear from the context
  { projectId: string; data: Record<string, any> },
  { rejectValue: string | Record<string, any> }
>(
  "departments/updateProjectDepartmentStage",
  async ({ projectId, data }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL
        }/departments/project/${projectId}/stage`,
        data,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: unknown) {
      const error = err as AxiosError;
      return rejectWithValue(
        error.response?.data || "Failed to update project stage"
      );
    }
  }
);

const departmentKanbanSlice = createSlice({
  name: "departmentKanban",
  initialState,
  reducers: {
    setCurrentDepartment: (
      state,
      action: PayloadAction<DepartmentsKanban | Department>
    ) => {
      state.currentDepartment = action.payload;
    },
    clearCurrentDepartment: (state) => {
      state.currentDepartment = null;
    },
    clearDepartmentError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Department
      .addCase(createDepartment.pending, (state) => {
        state.status = "adding";
        state.error = null;
      })
      .addCase(
        createDepartment.fulfilled,
        (state, action: PayloadAction<Department>) => {
          state.status = "succeeded";
          state.departments.push(action.payload);
          state.error = null;
        }
      )
      .addCase(createDepartment.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })

      // Get All Departments
      .addCase(getAllDepartments.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        getAllDepartments.fulfilled,
        (state, action: PayloadAction<Department[]>) => {
          state.status = "succeeded";
          state.departments = action.payload;
          state.error = null;
        }
      )
      .addCase(getAllDepartments.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })

      // Get Department by ID
      .addCase(getDepartmentById.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        getDepartmentById.fulfilled,
        (state, action: PayloadAction<Department>) => {
          state.status = "succeeded";
          state.currentDepartment = action.payload;
          state.error = null;
        }
      )
      .addCase(getDepartmentById.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })

      // Update Department
      .addCase(updateDepartment.pending, (state) => {
        state.status = "updating";
        state.error = null;
      })
      .addCase(
        updateDepartment.fulfilled,
        (state, action: PayloadAction<Department>) => {
          state.status = "succeeded";
          const index = state.departments.findIndex(
            (dept) => dept._id === action.payload._id
          );
          if (index !== -1) {
            state.departments[index] = action.payload;
          }
          if (state.currentDepartment?._id === action.payload._id) {
            state.currentDepartment = action.payload;
          }
          state.error = null;
        }
      )
      .addCase(updateDepartment.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })

      // Delete Department
      .addCase(deleteDepartment.pending, (state) => {
        state.status = "deleting";
        state.error = null;
      })
      .addCase(
        deleteDepartment.fulfilled,
        (state, action: PayloadAction<{ id: string; message: string }>) => {
          state.status = "succeeded";
          state.departments = state.departments.filter(
            (dept) => dept._id !== action.payload.id
          );
          if (state.currentDepartment?._id === action.payload.id) {
            state.currentDepartment = null;
          }
          state.error = null;
        }
      )
      .addCase(deleteDepartment.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })

      // Get All Department Kanban Boards
      .addCase(getAllDepartmentKanbanBoards.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        getAllDepartmentKanbanBoards.fulfilled,
        (state, action: PayloadAction<DepartmentsKanban[]>) => {
          state.status = "succeeded";
          state.departmentKanbanBoards = action.payload;
          state.error = null;
        }
      )
      .addCase(getAllDepartmentKanbanBoards.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })

      // Get Department Kanban Board
      .addCase(getDepartmentKanbanBoard.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        getDepartmentKanbanBoard.fulfilled,
        (state, action: PayloadAction<DepartmentsKanban>) => {
          state.status = "succeeded";
          state.currentDepartmentKanban = action.payload;
          state.error = null;
        }
      )
      .addCase(getDepartmentKanbanBoard.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })

      // Update Project Department Stage
      .addCase(updateProjectDepartmentStage.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        updateProjectDepartmentStage.fulfilled,
        (state, action: PayloadAction<any>) => {
          state.status = "succeeded";
          if (state.currentDepartmentKanban) {
            const kanbanBoard =
              state.currentDepartmentKanban as DepartmentsKanban;
            if ("columns" in kanbanBoard) {
              const { departmentId, stage } = action.payload.departmentMapping;
              if (kanbanBoard._id === departmentId) {
                kanbanBoard.columns = kanbanBoard.columns.map((column) => {
                  if (column.title === stage) {
                    return {
                      ...column,
                      projects: [...column.projects, action.payload],
                    };
                  }
                  return {
                    ...column,
                    projects: column.projects.filter(
                      (project) => project._id !== action.payload._id
                    ),
                  };
                });
              }
            }
          }
          state.error = null;
        }
      )
      .addCase(updateProjectDepartmentStage.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      });
  },
});

export const {
  setCurrentDepartment,
  clearCurrentDepartment,
  clearDepartmentError,
} = departmentKanbanSlice.actions;

export default departmentKanbanSlice.reducer;
