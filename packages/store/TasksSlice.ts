import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";
import { Task, TasksKanban, Notice, SubTask } from "@rofodio/types/tasksKanban";
import Cookies from "js-cookie";

interface TasksState {
  allTasks: Task[];
  tasks: TasksKanban | Record<string, any>;
  task: Task | Record<string, unknown>;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: TasksState = {
  allTasks: [],
  tasks: {},
  task: {},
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

export const fetchAllProjectsTasks = createAsyncThunk<
  TasksKanban,
  void,
  { rejectValue: any }
>("kanban/fetchAllProjectsTasks", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/tasks/all-projects`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "An error occurred while fetching tasks"
    );
  }
});

export const fetchAllProjectTasks = createAsyncThunk<
  TasksKanban,
  { id: string | undefined },
  { rejectValue: any }
>("kanban/fetchAllProjectTasks", async ({ id }, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/projects/${id}/kanban`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "An error occurred while fetching tasks"
    );
  }
});

export const fetchAllPersonalTasks = createAsyncThunk<
  TasksKanban,
  void,
  { rejectValue: any }
>("kanban/fetchAllPersonalTasks", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/projects/personal/kanban`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "An error occurred while fetching tasks"
    );
  }
});

export const fetchAllWorkTasks = createAsyncThunk<
  TasksKanban,
  void,
  { rejectValue: any }
>("kanban/fetchAllWorkTasks", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/projects/work/kanban`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "An error occurred while fetching tasks"
    );
  }
});

export const fetchAllTeamTasks = createAsyncThunk<
  TasksKanban,
  void,
  { rejectValue: any }
>("kanban/fetchAllTeamTasks", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/projects/team/kanban`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "An error occurred while fetching tasks"
    );
  }
});

export const fetchAllTasks = createAsyncThunk<
  Task[],
  { type: string },
  { rejectValue: any }
>("kanban/fetchAllTasks", async ({ type }, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/tasks?type=${type}`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "An error occurred while fetching tasks"
    );
  }
});

export const addTask = createAsyncThunk<Task, any, { rejectValue: any }>(
  "kanban/addTask",
  async (taskData, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/tasks`,
        taskData,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || "An error occurred while adding tasks"
      );
    }
  }
);

export const addSubTask = createAsyncThunk<
  Task,
  { id: string; subTasks: SubTask[] },
  { rejectValue: any }
>("kanban/addSubTask", async ({ id, subTasks }, { rejectWithValue }) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/tasks/${id}/subtasks`,
      { subTasks },
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "An error occurred while adding tasks"
    );
  }
});

export const addTaskAssignees = createAsyncThunk<
  Task,
  { taskId: string; assignedTo: string[] },
  { rejectValue: any }
>(
  "kanban/addTaskAssignees",
  async ({ taskId, assignedTo }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/tasks/${taskId}/addAssigners`,
        { assignedTo },
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || "An error occurred while adding tasks"
      );
    }
  }
);

export const removeTaskAssignees = createAsyncThunk<
  Task,
  { taskId: string; assignedTo: string[] },
  { rejectValue: any }
>(
  "kanban/removeTaskAssignees",
  async ({ taskId, assignedTo }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/tasks/${taskId}/removeAssigners`,
        { assignedTo },
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || "An error occurred while adding tasks"
      );
    }
  }
);

export const updateSubTask = createAsyncThunk<
  Task,
  { taskId: string; subTaskId: string; updates: Partial<SubTask> },
  { rejectValue: any }
>(
  "kanban/updateSubTask",
  async ({ taskId, subTaskId, updates }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/tasks/${taskId}/subtasks/${subTaskId}`,
        updates,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || "An error occurred while adding tasks"
      );
    }
  }
);

export const deleteSubTask = createAsyncThunk<
  Task,
  { taskId: string; subTaskId: string },
  { rejectValue: any }
>(
  "kanban/deleteSubTask",
  async ({ taskId, subTaskId }, { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/tasks/${taskId}/subtasks/${subTaskId}`,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || "An error occurred while adding tasks"
      );
    }
  }
);

export const addTaskNotice = createAsyncThunk<
  Task,
  { id: string; notice: Partial<Notice> },
  { rejectValue: any }
>("kanban/addTaskNotice", async ({ id, notice }, { rejectWithValue }) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/tasks/${id}/notices`,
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

export const fetchTaskById = createAsyncThunk<
  Task,
  string,
  { rejectValue: any }
>("kanban/fetchTaskById", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/tasks/${id}`
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "An error occurred while fetching the task"
    );
  }
});

export const updateTaskById = createAsyncThunk<
  Task,
  { id: string; updates: any },
  { rejectValue: any }
>("kanban/updateTaskById", async ({ id, updates }, { rejectWithValue }) => {
  try {
    const response = await axios.patch(
      `${import.meta.env.VITE_API_BASE_URL}/tasks/${id}`,
      updates,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "An error occurred while updating the task"
    );
  }
});

export const deleteTaskById = createAsyncThunk<
  any,
  { id: string },
  { rejectValue: any }
>("kanban/deleteTaskById", async ({ id }, { rejectWithValue }) => {
  try {
    const response = await axios.delete(
      `${import.meta.env.VITE_API_BASE_URL}/tasks/${id}`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "An error occurred while updating the task"
    );
  }
});

export const addTaskAttachment = createAsyncThunk<
  Task,
  { id: string; attachments: string[] },
  { rejectValue: any }
>(
  "projects/addTaskAttachment",
  async ({ id, attachments }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/tasks/${id}/add_attachments`,
        { attachments },
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const removeTaskAttachment = createAsyncThunk<
  Task,
  { id: string; attachments: string[] },
  { rejectValue: any }
>(
  "projects/removeTaskAttachment",
  async ({ id, attachments }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/tasks/${id}/remove_attachments`,
        { attachments },
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const replaceTaskFiles = createAsyncThunk<
  Task,
  { id: string; fileId: string; fileType: string; newFile: string },
  { rejectValue: any }
>(
  "projects/replaceTaskFiles",
  async ({ id, fileId, fileType, newFile }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/tasks/${id}/replace-file`,
        { fileId, newFile, fileType },
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const handleTaskFiles = createAsyncThunk<
  Task,
  { id: string; field: string; action: string; files: any },
  { rejectValue: any }
>(
  "projects/handleTaskFiles",
  async ({ id, field, action, files }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/tasks/${id}/update-field?field=${field}&action=${action}`,
        files,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  }
);

export const updateBoardColumns = createAsyncThunk<
  any,
  { id: string; updates: any },
  { rejectValue: any }
>("kanban/updateBoardColumns", async ({ id, updates }, { rejectWithValue }) => {
  try {
    const response = await axios.put(
      `${import.meta.env.VITE_API_BASE_URL}/projects/${id}/kanban/columns`,
      updates,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "An error occurred while updating the task"
    );
  }
});

export const updateAllProjectsColumns = createAsyncThunk<
  any,
  { updates: any },
  { rejectValue: any }
>(
  "kanban/updateAllProjectsColumns",
  async ({ updates }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/projects/kanban/update-column`,
        updates,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message ||
          "An error occurred while updating the task"
      );
    }
  }
);

export const deleteBoardColumns = createAsyncThunk<
  any,
  { projectId: string; columnTitle: string },
  { rejectValue: any }
>(
  "kanban/deleteBoardColumns",
  async ({ projectId, columnTitle }, { rejectWithValue }) => {
    try {
      const response = await axios.delete(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/projects/${projectId}/kanban/columns/${columnTitle}`,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message ||
          "An error occurred while deleteing the task"
      );
    }
  }
);

export const updatePersonalTasksColumns = createAsyncThunk<
  any,
  { updates: any },
  { rejectValue: any }
>(
  "kanban/updatePersonalTasksColumns",
  async ({ updates }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/projects/personal/kanban/columns`,
        updates,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message ||
          "An error occurred while updating the task"
      );
    }
  }
);

export const updateTasktNoteViewStatus = createAsyncThunk<
  Task,
  { id: string; noteId: string },
  { rejectValue: any }
>(
  "projects/updateTasktNoteViewStatus",
  async ({ id, noteId }, { rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${
          import.meta.env.VITE_API_BASE_URL
        }/tasks/${id}/notes/${noteId}/view`,
        {},
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  }
);

const TasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllTasks.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAllProjectsTasks.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.tasks = action.payload;
        state.error = null;
      })
      .addCase(fetchAllProjectTasks.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.tasks = action.payload;
        state.error = null;
      })
      .addCase(fetchAllProjectTasks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
        state.tasks = {};
      })
      .addCase(fetchAllPersonalTasks.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.tasks = action.payload;
        state.error = null;
      })
      .addCase(fetchAllWorkTasks.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.tasks = action.payload;
        state.error = null;
      })
      .addCase(fetchAllTeamTasks.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.tasks = action.payload;
        state.error = null;
      })
      .addCase(fetchAllTasks.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.allTasks = action.payload;
        state.error = null;
      })
      .addCase(fetchAllTasks.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchTaskById.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchTaskById.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.task = action.payload;
        state.error = null;
      })
      .addCase(fetchTaskById.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(updateTaskById.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(updateTaskById.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.task = action.payload;
        state.error = null;
      })
      .addCase(deleteTaskById.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.task = action.payload;
        state.error = null;
      })
      .addCase(updateBoardColumns.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.task = action.payload;
        state.error = null;
      })
      .addCase(updateAllProjectsColumns.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.task = action.payload;
        state.error = null;
      })
      .addCase(removeTaskAttachment.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(handleTaskFiles.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(addTaskAttachment.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(deleteBoardColumns.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.task = action.payload;
        state.error = null;
      })
      .addCase(updatePersonalTasksColumns.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.task = action.payload;
        state.error = null;
      })
      .addCase(updateTasktNoteViewStatus.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })

      .addCase(updateTaskById.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(addTask.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(addSubTask.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(addTaskAssignees.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(removeTaskAssignees.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(updateSubTask.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(deleteSubTask.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(addTaskNotice.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(addTaskNotice.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(addTaskNotice.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      });
  },
});

export default TasksSlice.reducer;
