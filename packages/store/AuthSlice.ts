import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";
import { User } from "./StoreTypes";

interface InitialStateProps {
  user: User | null;
  users: User[];
  filteredUsers: User[];
  jobTitles: any;
  status: string;
  error: string | null;
}

const initialState: InitialStateProps = {
  user: null,
  users: [],
  filteredUsers: [],
  jobTitles: {},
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

const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL}/auth`;

export const createUser = createAsyncThunk<any, any>(
  "auth/createUser",
  async (userData, { rejectWithValue, dispatch }) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/signup`,
        userData,
        getAuthHeaders()
      );
      dispatch(getAllUsers());
      return response.data.user;
    } catch (err: any) {
      console.log(err);
      return rejectWithValue(
        err.response.data || "An error occurred while creating user"
      );
    }
  }
);

export const signIn = createAsyncThunk<any, any>(
  "auth/signIn",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/login`, credentials);

      Cookies.set("token", response.data.token, {
        expires: new Date("2035-01-19"),
        // secure: true,
        // sameSite: "strict",
      });
      localStorage.setItem("user", JSON.stringify(response?.data?.user));

      return response.data;
    } catch (err: any) {
      console.log(err);

      return rejectWithValue(
        err.response.data.error || "An error occurred during sign in"
      );
    }
  }
);

export async function getUserDataByToken(token: string) {
  if (!token) return null;
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/users/me`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    localStorage.setItem("user", JSON.stringify(response.data));
    return response.data;
  } catch (err) {
    console.log(err);
    window.location.replace(window.location.origin + "/signin");
  }
}

export const signOut = createAsyncThunk(
  "auth/signOut",
  async (navigate: (path: string) => void, socket: any) => {
    try {
      const userDataString = localStorage.getItem("user");
      const userData = userDataString ? JSON.parse(userDataString) : null;
      await axios.post(
        `${API_BASE_URL}/logout/`,
        { user: userData },
        getAuthHeaders()
      );
      socket.removeAllListeners();

      socket.disconnect();

      localStorage.removeItem("user");
      console.log("Signed out successfully");
      Cookies.remove("token");
      localStorage.removeItem("dashboardLayouts");
    } catch (err: any) {
      console.log(err);
    } finally {
      console.log("Redirecting to sign in page");
      navigate("/signin");
    }
  }
);

export const getAllUsers = createAsyncThunk("auth/getAllUsers", async () => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/users/`,
      getAuthHeaders()
    );

    return response.data;
  } catch (err: any) {
    if (err.status === 401) {
      Cookies.remove("token");
      localStorage.removeItem("dashboardLayouts");
      localStorage.removeItem("user");
      window.location.replace(window.location.origin + "/signin");
    }
    console.log(err);
  }
});

export const getFilteredUsers = createAsyncThunk<any, any>(
  "auth/getFilteredUsers",
  async ({ title }: { title: string }) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/users/?jobTitle=${title}`,
        getAuthHeaders()
      );
      return response.data;
    } catch (err) {
      console.log(err);
    }
  }
);

export const getAllJobTitles = createAsyncThunk(
  "auth/getAllJobTitles",
  async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/users/users-by-jobtitle`,
        getAuthHeaders()
      );
      return response.data;
    } catch (err) {
      console.log(err);
    }
  }
);

export const initializeUser = createAsyncThunk(
  "auth/initializeUser",
  async (_, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");
      if (!token) {
        return null;
      }

      // Fetch user data from server using token
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/users/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Update localStorage with the latest user data from server
      // This ensures the user data in localStorage is always in sync with the server
      localStorage.setItem("user", JSON.stringify(response.data));
      return response.data;
    } catch (err: any) {
      console.error("Failed to initialize user:", err);
      // If there's an error (e.g., invalid token), clear localStorage and cookies
      localStorage.removeItem("user");
      Cookies.remove("token");
      return rejectWithValue("Failed to initialize user from server");
    }
  }
);

export const deleteUser = createAsyncThunk<any, string>(
  "auth/deleteUser",
  async (userId, { rejectWithValue, dispatch }) => {
    try {
      const response = await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/users/${userId}`,
        getAuthHeaders()
      );
      dispatch(getAllUsers());

      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.error || "An error occurred while deleting the user"
      );
    }
  }
);

export const editUser = createAsyncThunk(
  "auth/editUser",
  async (userData: Record<string, any>, { dispatch, rejectWithValue }) => {
    try {
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/users/${userData.id}`,
        userData,
        getAuthHeaders()
      );
      localStorage.setItem("user", JSON.stringify(response.data));
      // Dispatch initializeUser to update the state
      dispatch(initializeUser());

      return response.data;
    } catch (err: any) {
      console.error("Update failed:", err.response || err);
      return rejectWithValue(
        err.response?.data?.error || "An error occurred while updating the user"
      );
    }
  }
);

export const editOtherUser = createAsyncThunk(
  "auth/editUser",
  async (userData: Record<string, any>, { dispatch, rejectWithValue }) => {
    try {
      if (!userData?.name?.last) {
        userData.name.last = " ";
      }
      const response = await axios.patch(
        `${import.meta.env.VITE_API_BASE_URL}/users/${userData.id}`,
        userData,
        getAuthHeaders()
      );
      // dispatch(getAllUsers()); unnecessary call

      return response.data;
    } catch (err: any) {
      console.error("Update failed:", err.response || err);
      return rejectWithValue(
        err.response?.data?.error || "An error occurred while updating the user"
      );
    }
  }
);

export const forgetPassword = createAsyncThunk<any, any>(
  "ResetPassword/forgetPassword",
  async (email, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/users/forgetPassword`,
        email,
        {
          headers: {
            "api-key": import.meta.env.VITE_BREVO_API_KEY,
            "Content-Type": "application/json",
          },
        }
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

export const resetPassword = createAsyncThunk<
  any,
  {
    id: string | undefined;
    resetData: { token: string | null; newPassword: string };
  },
  { rejectValue: any }
>(
  "ResetPassword/resetPassword",
  async ({ id, resetData }, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/users/resetPassword/${id}`,
        resetData
      );
      return response.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.users.push(action.payload);
        state.error = null;
      })
      .addCase(createUser.rejected, (state, action: any) => {
        state.status = "failed";
        state.error =
          `${action.payload?.error || ""} ${action?.payload?.message || ""}` ||
          "Unknown error";
      })
      .addCase(signIn.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload;
        state.error = null;
      })
      .addCase(signIn.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload as { error: string }).error;
      })
      .addCase(getAllUsers.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(getAllUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.users = action.payload;
        state.error = null;
      })
      .addCase(getAllUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string | null;
      })
      .addCase(getFilteredUsers.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(getFilteredUsers.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.filteredUsers = action.payload;
        state.error = null;
      })
      .addCase(getFilteredUsers.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string | null;
      })
      .addCase(getAllJobTitles.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(getAllJobTitles.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.jobTitles = action.payload;
        state.error = null;
      })
      .addCase(getAllJobTitles.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string | null;
      })
      .addCase(initializeUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(signOut.pending, (state) => {
        state.status = "loading";
      })
      .addCase(signOut.fulfilled, (state) => {
        state.status = "idle";
        state.user = null;
        state.users = [];
        state.error = null;
      })
      .addCase(signOut.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string | null;
      })
      .addCase(deleteUser.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.users = state.users.filter(
          (user: User) => user._id !== action.payload._id
        );
        state.error = null;
      })
      .addCase(deleteUser.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })
      .addCase(editUser.pending, (state) => {
        state.status = "loading";
      })
      .addCase(editUser.fulfilled, (state, action) => {
        state.status = "idle";
        state.user = action.payload;
      })
      .addCase(editUser.rejected, (state, action) => {
        state.status = "idle";
        state.error = action.payload as string;
      })
      .addCase(forgetPassword.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(forgetPassword.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(forgetPassword.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "An error occurred";
      })
      .addCase(resetPassword.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(resetPassword.fulfilled, (state) => {
        state.status = "succeeded";
        state.error = null;
      })
      .addCase(resetPassword.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message ?? "An error occurred";
      });
  },
});

export default authSlice.reducer;
