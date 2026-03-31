import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";

interface FilesState {
  uploading: boolean;
  success: boolean;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: FilesState = {
  uploading: false,
  success: false,
  status: "idle",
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

export const uploadFiles = createAsyncThunk<any, any>(
  "Files/uploadFiles",
  async (files, { rejectWithValue }) => {
    const formData = new FormData();

    // Append each file to FormData using the key `file[]` for multiple files
    // files.forEach((file, index) => {
    //   formData.append(`file`, file); // Key must be `file[]` for multiple files
    // });

    Array.from(files).forEach((file) => {
      formData.append("files", file as Blob);
    });

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/files/upload-file`, // Ensure backend supports multiple files with `file[]`
        formData,
        getAuthHeaders()
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const filesSlice = createSlice({
  name: "Files",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(uploadFiles.pending, (state) => {
        state.uploading = true;
        state.success = false;
        state.error = null;
      })
      .addCase(uploadFiles.fulfilled, (state) => {
        state.uploading = false;
        state.success = true;
        state.error = null;
      })
      .addCase(uploadFiles.rejected, (state, action) => {
        state.uploading = false;
        state.success = false;
        state.error = (action.payload as string) || action.error.message  || "Error uploading file.";
      });
  },
});

// const handlePending = (state) => {
//   state.status = "loading";
//   state.error = null;
// };

// const handleFulfilled = (state) => {
//   state.status = "succeeded";
//   state.error = null;
// };

// const handleRejected = (state, action) => {
//   state.status = "failed";
//   state.error = action.error.message ?? "An error occurred";
// };

export default filesSlice.reducer;
