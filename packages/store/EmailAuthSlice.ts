import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";

interface User {
  role: string;
  name: string;
  email: string;
}

interface EmailAuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  user: { email: string; name: string };
  error?: string;
}

interface LogoutResponse {
  success: boolean;
  error?: string;
}

interface ForgetPasswordResponse {
  success: boolean;
  error?: string;
}

// Update thunk names to be more specific
export const loginEmailUser = createAsyncThunk<
  User,
  LoginCredentials,
  { rejectValue: string }
>(
  "emailAuth/login", // Change namespace
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_DOMAIN_NAME}/api/auth/login`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        }
      );
      const data = (await response.json()) as LoginResponse;
      if (data.success) {
        const existingUserData = localStorage.getItem("user");
        const existingRole = existingUserData
          ? JSON.parse(existingUserData).role
          : null;
        const userData = { ...data.user, role: existingRole };
        localStorage.setItem("userData", JSON.stringify(userData));
        return userData;
      }
      return rejectWithValue(data.error || "Login failed");
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const logoutEmailUser = createAsyncThunk<
  null,
  void,
  { rejectValue: string }
>(
  "emailAuth/logout", // Change namespace
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_DOMAIN_NAME}/api/auth/logout`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const data = (await response.json()) as LogoutResponse;
      if (data.success) {
        localStorage.removeItem("userData");
        return null;
      }
      return rejectWithValue(data.error || "Logout failed");
    } catch (error) {
      return rejectWithValue((error as Error).message);
    }
  }
);

export const forgetPasswordUser = createAsyncThunk<
  { success: boolean },
  string,
  { rejectValue: string }
>("emailAuth/forgetPassword", async (email, { rejectWithValue }) => {
  try {
    const response = await fetch(
      `${import.meta.env.VITE_DOMAIN_NAME}/api/auth/forget-password`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      }
    );
    const data = (await response.json()) as ForgetPasswordResponse;
    if (data.success) {
      return { success: true };
    }
    return rejectWithValue(data.error || "Password reset failed");
  } catch (error) {
    return rejectWithValue((error as Error).message);
  }
});

// Get user data from localStorage with type safety
const getUserFromLocalStorage = (): User | null => {
  const userData = localStorage.getItem("userData");
  if (userData) {
    try {
      return JSON.parse(userData);
    } catch (e) {
      console.error("Error parsing user data from localStorage", e);
      return null;
    }
  }
  return null;
};

const initialState: EmailAuthState = {
  user: getUserFromLocalStorage(),
  loading: false,
  error: null,
};

const emailAuthSlice = createSlice({
  name: "emailAuth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginEmailUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        loginEmailUser.fulfilled,
        (state, action: PayloadAction<User>) => {
          state.loading = false;
          state.user = action.payload;
          state.error = null;
        }
      )
      .addCase(loginEmailUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Login failed";
      })
      .addCase(logoutEmailUser.fulfilled, (state) => {
        state.user = null;
      })
      .addCase(forgetPasswordUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(forgetPasswordUser.fulfilled, (state) => {
        state.loading = false;
        state.error = null;
      })
      .addCase(forgetPasswordUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Password reset failed";
      });
  },
});

export const { clearError } = emailAuthSlice.actions;
export default emailAuthSlice.reducer;
