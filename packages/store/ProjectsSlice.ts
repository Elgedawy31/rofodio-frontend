import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { ProjectsKanban, Project } from "@rofodio/types/projectsKanban";
import Cookies from "js-cookie";

interface ProjectsState {
  projects: Project[];
  projectsKanban: ProjectsKanban | Record<string, unknown>;
  archivedProjects: Project[];
  selectedProject: Project | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  loadingStates: Record<string, boolean>;
  error: string | null;
}

const initialState: ProjectsState = {
  projects: [],
  projectsKanban: {},
  archivedProjects: [],
  selectedProject: null,
  status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
  loadingStates: {},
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

export const createProject = createAsyncThunk<
  Project,
  any,
  { rejectValue: any }
>("projects/createProject", async (projectData, { rejectWithValue }) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/projects`,
      projectData,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || err.message);
  }
});

export const fetchProjects = createAsyncThunk<
  Project[],
  void,
  { rejectValue: any }
>("projects/fetchProjects", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/projects`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response.data);
  }
});

export const fetchProjectsKanban = createAsyncThunk<
  ProjectsKanban,
  void,
  { rejectValue: any }
>("projects/fetchProjectsKanban", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/projects/all/kanban`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response.data);
  }
});

export const updateProjectKanbanColumn = createAsyncThunk<
  any,
  { updates: any },
  { rejectValue: any }
>(
  "projects/updateProjectKanbanColumn",
  async ({ updates }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/projects/all/kanban/columns`,
        updates,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const fetchArchivedProjects = createAsyncThunk<
  Project[],
  void,
  { rejectValue: any }
>("projects/fetchArchivedProjects", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/projects/archived/stats`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response.data);
  }
});

export const archiveProject = createAsyncThunk<
  any,
  string,
  { rejectValue: any }
>("projects/archiveProject", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.patch(
      `${import.meta.env.VITE_API_BASE_URL}/projects/${id}/archive`,
      {},
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response.data);
  }
});

export const unarchiveProject = createAsyncThunk<
  any,
  string,
  { rejectValue: any }
>("projects/unarchiveProject", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.patch(
      `${import.meta.env.VITE_API_BASE_URL}/projects/${id}/unarchive`,
      {},
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response.data);
  }
});

export const fetchProjectById = createAsyncThunk<
  Project,
  string | undefined,
  { rejectValue: any }
>("projects/fetchProjectById", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/projects/${id}`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data || err.message);
  }
});

// Async thunk for updating a project
export const updateProjectById = createAsyncThunk<
  Project,
  { id: string; projectData: any },
  { rejectValue: any }
>(
  "projects/updateProjectById",
  async ({ id, projectData }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/projects/${id}`,
        projectData,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const addProjectMember = createAsyncThunk<
  Project,
  { projectId: string; team: any },
  { rejectValue: any }
>(
  "projects/addProjectMember",
  async ({ projectId, team }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/projects/${projectId}/add-member`,
        team,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const removeProjectMember = createAsyncThunk<
  Project,
  { projectId: string; team: any },
  { rejectValue: any }
>(
  "projects/removeProjectMember",
  async ({ projectId, team }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/projects/${projectId}/remove-member`,
        team,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const deleteProjectById = createAsyncThunk<
  string,
  string,
  { rejectValue: any }
>("projects/deleteProjectById", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.delete(
      `${import.meta.env.VITE_API_BASE_URL}/projects/${id}`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(err.response.data);
  }
});

export const addProjectAttachments = createAsyncThunk<
  Project,
  { id: string; attachments: string[] },
  { rejectValue: any }
>(
  "projects/addProjectAttachments",
  async ({ id, attachments }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/projects/${id}/add-attachments`,
        { attachments },
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const removeProjectAttachments = createAsyncThunk<
  Project,
  { id: string; attachments: string[] },
  { rejectValue: any }
>(
  "projects/removeProjectAttachments",
  async ({ id, attachments }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/projects/${id}/remove-attachments`,
        { attachments },
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const handleProjectFiles = createAsyncThunk<
  Project,
  { id: string | undefined; field: string; action: string; files: any },
  { rejectValue: any }
>(
  "projects/handleProjectFiles",
  async ({ id, field, action, files }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/projects/${id}/updateField?field=${field}&action=${action}`,
        files,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const replaceProjectFiles = createAsyncThunk<
  Project,
  { id: string | undefined; fileId: string; fileType: string; newFile: string },
  { rejectValue: any }
>(
  "projects/replaceProjectFiles",
  async ({ id, fileId, fileType, newFile }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/projects/${id}/replace-file`,
        { fileId, newFile, fileType },
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const updateProjectNoteViewStatus = createAsyncThunk<
  Project,
  { projectId: string; noteId: string },
  { rejectValue: any }
>(
  "projects/updateProjectNoteViewStatus",
  async ({ projectId, noteId }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/projects/${projectId}/notes/${noteId}/view`,
        {},
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const addProjectComments = createAsyncThunk<
  Project,
  { id: string; notice: any },
  { rejectValue: any }
>("kanban/addProjectComments", async ({ id, notice }, { rejectWithValue }) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/projects/${id}/notices`,
      notice,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "An error occurred while fetching tasks"
    );
  }
});

const projectsSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    addProject: (state, action: PayloadAction<Project>) => {
      state.projects.push(action.payload);
    },
    removeProject: (state, action: PayloadAction<string>) => {
      state.projects = state.projects.filter(
        (project) => project._id !== action.payload
      );
    },
    clearProject: (state) => {
      state.selectedProject = null;
    },
    updateProject: (
      state,
      action: PayloadAction<{ id: string; changes: Partial<Project> }>
    ) => {
      const { id, changes } = action.payload;
      const existingProject = state.projects.find(
        (project) => project._id === id
      );
      if (existingProject) {
        Object.assign(existingProject, changes);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Project
      .addCase(createProject.pending, (state) => {
        state.status = "loading";
      })
      .addCase(createProject.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.projects.push(action.payload);
      })
      .addCase(createProject.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // Fetch All Projects
      .addCase(fetchProjects.pending, (state) => {
        state.status = "loading";
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.projects = action.payload;
      })
      .addCase(fetchProjectsKanban.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.projectsKanban = action.payload;
      })
      .addCase(updateProjectKanbanColumn.fulfilled, (state) => {
        state.status = "succeeded";
        //  state.projectsKanban = action.payload;
      })
      .addCase(fetchArchivedProjects.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.archivedProjects = action.payload;
      })
      .addCase(archiveProject.fulfilled, (state) => {
        state.status = "succeeded";
        //    state.projects = action.payload;
      })
      .addCase(unarchiveProject.fulfilled, (state) => {
        state.status = "succeeded";
        //    state.projects = action.payload;
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // Fetch Project By ID
      .addCase(fetchProjectById.pending, (state) => {
        state.status = "loading";
        state.loadingStates["projectLoading"] = false;
      })
      .addCase(fetchProjectById.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.loadingStates["projectLoading"] = true;
        state.selectedProject = action.payload;
      })
      .addCase(fetchProjectById.rejected, (state, action) => {
        state.status = "failed";
        state.loadingStates["projectLoading"] = false;
        state.error = action.payload;
      })
      // Update Project
      .addCase(updateProjectById.pending, (state) => {
        state.status = "loading";
      })
      .addCase(updateProjectById.fulfilled, (state, action) => {
        state.status = "succeeded";
        const index = state.projects.findIndex(
          (project) => project._id === action.payload._id
        );
        if (index !== -1) {
          state.projects[index] = action.payload;
        }
        state.selectedProject = action.payload;
      })
      .addCase(addProjectMember.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.selectedProject = action.payload;
      })
      .addCase(removeProjectMember.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.selectedProject = action.payload;
      })
      .addCase(updateProjectById.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // Delete Project
      .addCase(deleteProjectById.pending, (state) => {
        state.status = "loading";
      })
      .addCase(deleteProjectById.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.projects = state.projects.filter(
          (project) => project._id !== action.payload
        );
        if (
          state.selectedProject &&
          state.selectedProject._id === action.payload
        ) {
          state.selectedProject = null;
        }
      })
      .addCase(deleteProjectById.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(addProjectAttachments.fulfilled, handleFulfilled)
      .addCase(removeProjectAttachments.fulfilled, handleFulfilled)
      .addCase(handleProjectFiles.fulfilled, handleFulfilled)
      .addCase(replaceProjectFiles.fulfilled, handleFulfilled)
      .addCase(updateProjectNoteViewStatus.fulfilled, handleFulfilled)
      .addCase(addProjectComments.fulfilled, handleFulfilled);
  },
});

// Export synchronous actions
export const { addProject, removeProject, clearProject, updateProject } =
  projectsSlice.actions;

const handleFulfilled = (state: ProjectsState) => {
  state.status = "succeeded";
  state.error = null;
};

export default projectsSlice.reducer;
