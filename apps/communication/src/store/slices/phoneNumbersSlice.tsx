import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchSystemNumbersApi,
  fetchAvailableNumbersApi,
  purchasePhoneNumberApi,
  assignPhoneNumberApi,
  revokePhoneNumberApi
} from "../../lib/phoneNumber";

// Define error interface
interface ErrorResponse {
  message: string;
  code?: string;
  details?: any;
}

// Async thunk for fetching available numbers
export const fetchAvailableNumbers = createAsyncThunk(
  "phoneNumbers/fetchAvailable",
  async (params: any, { rejectWithValue }) => {
    try {
      const response = await fetchAvailableNumbersApi(params);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : "Failed to fetch available numbers";

      return rejectWithValue({
        message: errorMessage,
        timestamp: new Date().toISOString(),
        params
      });
    }
  }
);

export const fetchSystemNumbers = createAsyncThunk(
  "phoneNumbers/fetchSystemNumbers",
  async ({ search, page, limit }: { search?: string; page: number; limit: number }, { rejectWithValue }) => {
    try {
      const response = await fetchSystemNumbersApi({ search, page, limit });
      return response;
    } catch (error) {
      // Enhanced error handling
      const errorMessage = error instanceof Error
        ? error.message
        : "Failed to fetch system numbers";

      return rejectWithValue({
        message: errorMessage,
        timestamp: new Date().toISOString(),
        params: { search, page, limit }
      });
    }
  }
);

// Async thunk for purchasing a number
export const purchasePhoneNumber = createAsyncThunk(
  "phoneNumbers/purchase",
  async (purchaseData: any, { rejectWithValue }) => {
    try {
      const response = await purchasePhoneNumberApi(purchaseData);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : "Failed to purchase phone number";

      return rejectWithValue({
        message: errorMessage,
        timestamp: new Date().toISOString(),
        purchaseData
      });
    }
  }
);

// Async thunk for assigning a number to a member
export const assignPhoneNumber = createAsyncThunk(
  "phoneNumbers/assign",
  async (assignData: any, { rejectWithValue }) => {
    try {
      const response = await assignPhoneNumberApi(assignData);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : "Failed to assign phone number";

      return rejectWithValue({
        message: errorMessage,
        timestamp: new Date().toISOString(),
        assignData
      });
    }
  }
);

// Async thunk for revoking a phone number
export const revokePhoneNumber = createAsyncThunk(
  "phoneNumbers/revoke",
  async (revokeData: any, { rejectWithValue }) => {
    try {
      const response = await revokePhoneNumberApi(revokeData);
      return response;
    } catch (error) {
      const errorMessage = error instanceof Error
        ? error.message
        : "Failed to revoke phone number";

      return rejectWithValue({
        message: errorMessage,
        timestamp: new Date().toISOString(),
        revokeData
      });
    }
  }
);

// Define types for state and actions
import { PayloadAction } from "@reduxjs/toolkit";

interface PaginationData {
  total: number;
  pages: number;
  page?: number;
  limit?: number;
}

interface NumbersState {
  numbers: any[];
  pagination: PaginationData;
  status: 'idle' | 'loading' | 'success' | 'error';
  error: any;
}

interface PhoneNumbersState {
  availableNumbers: NumbersState;
  systemNumbers: NumbersState;
  purchaseStatus: 'idle' | 'loading' | 'success' | 'error';
  purchasedNumber: any;
  assignStatus: 'idle' | 'loading' | 'success' | 'error';
  revokeStatus: 'idle' | 'loading' | 'success' | 'error';
  error: any;
}

const initialState: PhoneNumbersState = {
  availableNumbers: {
    numbers: [], // Each number object will include status
    pagination: {
      total: 0,
      pages: 0,
    },
    status: "idle",
    error: null,
  },
  systemNumbers: {
    numbers: [], // Each number object will include status
    pagination: {
      total: 0,
      pages: 0,
    },
    status: "idle",
    error: null,
  },
  purchaseStatus: "idle",
  purchasedNumber: null,
  assignStatus: "idle",
  revokeStatus: "idle",
  error: null,
};

const phoneNumbersSlice = createSlice({
  name: "phoneNumbers",
  initialState,
  reducers: {
    clearPurchaseStatus: (state) => {
      state.purchaseStatus = "idle";
      state.purchasedNumber = null;
      state.error = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Handle fetchAvailableNumbers
    builder
      .addCase(fetchAvailableNumbers.pending, (state: PhoneNumbersState) => {
        state.availableNumbers.status = "loading";
        state.availableNumbers.error = null;
      })
      .addCase(fetchAvailableNumbers.fulfilled, (state: PhoneNumbersState, action: PayloadAction<any>) => {
        state.availableNumbers.status = "success";
        state.availableNumbers.numbers = action.payload.local;
        state.availableNumbers.pagination = action.payload.pagination;
      })
      .addCase(fetchAvailableNumbers.rejected, (state: PhoneNumbersState, action: any) => {
        state.availableNumbers.status = "error";
        state.availableNumbers.error =
          action.payload || "Failed to fetch available numbers";
      })
      // Handle fetchSystemNumbers
      .addCase(fetchSystemNumbers.pending, (state: PhoneNumbersState) => {
        state.systemNumbers.status = "loading";
        state.systemNumbers.error = null;
      })
      .addCase(fetchSystemNumbers.fulfilled, (state: PhoneNumbersState, action: PayloadAction<any>) => {
        state.systemNumbers.status = "success";
        state.systemNumbers.numbers = action.payload.systemNumbers;
        state.systemNumbers.pagination = action.payload.pagination;
      })
      .addCase(fetchSystemNumbers.rejected, (state: PhoneNumbersState, action: any) => {
        state.systemNumbers.status = "error";
        state.systemNumbers.error =
          action.payload || "Failed to fetch system numbers";
      })
      // Handle purchasePhoneNumber
      .addCase(purchasePhoneNumber.pending, (state: PhoneNumbersState) => {
        state.purchaseStatus = "loading";
        state.error = null;
      })
      .addCase(purchasePhoneNumber.fulfilled, (state: PhoneNumbersState, action: PayloadAction<any>) => {
        state.purchaseStatus = "success";
        state.purchasedNumber = action.payload.purchasedNumber;
      })
      .addCase(purchasePhoneNumber.rejected, (state: PhoneNumbersState, action: any) => {
        state.purchaseStatus = "error";
        state.error = action.payload || "Failed to purchase number";
      })
      // Handle assignPhoneNumber
      .addCase(assignPhoneNumber.pending, (state: PhoneNumbersState) => {
        state.assignStatus = "loading";
        state.error = null;
      })
      .addCase(assignPhoneNumber.fulfilled, (state: PhoneNumbersState) => {
        state.assignStatus = "success";
      })
      .addCase(assignPhoneNumber.rejected, (state: PhoneNumbersState, action: any) => {
        state.assignStatus = "error";
        state.error = action.payload || "Failed to assign number";
      })
      // Handle revokePhoneNumber
      .addCase(revokePhoneNumber.pending, (state: PhoneNumbersState) => {
        state.revokeStatus = "loading";
        state.error = null;
      })
      .addCase(revokePhoneNumber.fulfilled, (state: PhoneNumbersState) => {
        state.revokeStatus = "success";
      })
      .addCase(revokePhoneNumber.rejected, (state: PhoneNumbersState, action: any) => {
        state.revokeStatus = "error";
        state.error = action.payload || "Failed to revoke number";
      });
  },
});

export const { clearPurchaseStatus, clearError } = phoneNumbersSlice.actions;

export default phoneNumbersSlice.reducer;
