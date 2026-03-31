import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import axios, { AxiosError } from "axios";
import { Department } from "@rofodio/types/departments";
import Cookies from "js-cookie";
import { Position } from "@rofodio/types/positions";

interface PositionsState {
  positions: Position[];
  error: string | null;
  statuses: {
    getAllPositionsStatus: "idle" | "loading" | "succeeded" | "failed";
    createPositionStatus: "idle" | "loading" | "succeeded" | "failed";
    updatePositionStatus: "idle" | "loading" | "succeeded" | "failed";
    deletePositionStatus: "idle" | "loading" | "succeeded" | "failed";
  };
}

const initialState: PositionsState = {
  positions: [],
  error: null,
  statuses: {
    getAllPositionsStatus: "idle",
    createPositionStatus: "idle",
    updatePositionStatus: "idle",
    deletePositionStatus: "idle",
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

// Async thunk to fetch all positions
export const getAllPositions = createAsyncThunk<
  Position[],
  void,
  { rejectValue: string | Record<string, any> }
>("positions/getAllPositions", async (_, { rejectWithValue }) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/positions`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: unknown) {
    const error = err as AxiosError;
    return rejectWithValue(error.response?.data || "Failed to fetch positions");
  }
});

// Dummy async thunk to create a position
export const createPosition = createAsyncThunk<
  Position,
  { name: string },
  { rejectValue: string | Record<string, any> }
>("positions/createPosition", async (data, { rejectWithValue }) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/positions`,
      data,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: unknown) {
    const error = err as AxiosError;
    return rejectWithValue(error.response?.data || "Failed to create position");
  }
});

// Dummy async thunk to update a position
export const updatePosition = createAsyncThunk<
  any,
  { id: string; name: string },
  { rejectValue: string | Record<string, any> }
>("positions/updatePosition", async (data, { rejectWithValue }) => {
  try {
    const response = await axios.put(
      `${import.meta.env.VITE_API_BASE_URL}/positions/${data.id}`,
      data.name,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: unknown) {
    const error = err as AxiosError;
    return rejectWithValue(error.response?.data || "Failed to update position");
  }
});

// Dummy async thunk to delete a position
export const deletePosition = createAsyncThunk<
  any,
  string,
  { rejectValue: string | Record<string, any> }
>("positions/deletePosition", async (id, { rejectWithValue }) => {
  try {
    const response = await axios.delete(
      `${import.meta.env.VITE_API_BASE_URL}/positions/${id}`,
      getAuthHeaders()
    );
    return response.data;
  } catch (err: unknown) {
    const error = err as AxiosError;
    return rejectWithValue(error.response?.data || "Failed to delete position");
  }
});

// Create the slice
const positionsSlice = createSlice({
  name: "positions",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Get all positions
      .addCase(getAllPositions.pending, (state) => {
        state.statuses.getAllPositionsStatus = "loading";
        state.error = null;
      })
      .addCase(
        getAllPositions.fulfilled,
        (state, action: PayloadAction<Position[]>) => {
          state.statuses.getAllPositionsStatus = "succeeded";
          state.positions = action.payload;
          state.error = null;
        }
      )
      .addCase(getAllPositions.rejected, (state, action) => {
        state.statuses.getAllPositionsStatus = "failed";
        state.error =
          typeof action.payload === "string" ? action.payload : "Unknown error";
      })
      // Create position
      .addCase(createPosition.pending, (state) => {
        state.statuses.createPositionStatus = "loading";
        state.error = null;
      })
      .addCase(
        createPosition.fulfilled,
        (state, action: PayloadAction<Position>) => {
          state.statuses.createPositionStatus = "succeeded";
          state.positions.push(action.payload);
          state.error = null;
        }
      )
      .addCase(createPosition.rejected, (state, action) => {
        state.statuses.createPositionStatus = "failed";
        state.error =
          typeof action.payload === "string" ? action.payload : "Unknown error";
      })
      // Update position
      .addCase(updatePosition.pending, (state) => {
        state.statuses.updatePositionStatus = "loading";
        state.error = null;
      })
      .addCase(
        updatePosition.fulfilled,
        (state, action: PayloadAction<Position>) => {
          state.statuses.updatePositionStatus = "succeeded";
          const index = state.positions.findIndex(
            (position: Position) => position.id === action.payload.id
          );
          if (index !== -1) {
            state.positions[index] = action.payload;
          }
          state.error = null;
        }
      )
      .addCase(updatePosition.rejected, (state, action) => {
        state.statuses.updatePositionStatus = "failed";
        state.error =
          typeof action.payload === "string" ? action.payload : "Unknown error";
      })
      // Delete position
      .addCase(deletePosition.pending, (state) => {
        state.statuses.deletePositionStatus = "loading";
        state.error = null;
      })
      .addCase(
        deletePosition.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.statuses.deletePositionStatus = "succeeded";
          state.positions = state.positions.filter(
            (position: Position) => position.id !== action.payload
          );
          state.error = null;
        }
      )
      .addCase(deletePosition.rejected, (state, action) => {
        state.statuses.deletePositionStatus = "failed";
        state.error =
          typeof action.payload === "string" ? action.payload : "Unknown error";
      });
  },
});

export default positionsSlice.reducer;
