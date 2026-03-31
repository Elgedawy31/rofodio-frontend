import axios, { AxiosError } from "axios";
import { getAuthHeaders } from "@rofodio/utils/utils";

interface SystemNumbersParams {
  search?: string;
  page: number;
  limit: number;
}

interface SystemNumberCapabilities {
  voice: boolean;
  SMS: boolean;
  MMS: boolean;
}

interface SystemNumber {
  friendlyName: string;
  phoneNumber: string;
  capabilities: SystemNumberCapabilities;
  isAssigned: boolean;
  assignedTo?: any; // Type could be more specific based on your data structure
}

interface PaginationData {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface SystemNumbersResponse {
  systemNumbers: SystemNumber[];
  pagination: PaginationData;
}

interface ErrorResponse {
  message: string;
  code?: string;
  details?: any;
}

/**
 * Fetches system phone numbers with pagination and search capabilities
 * @param params - Parameters for fetching system numbers
 * @returns Promise with system numbers data or error
 */
export const fetchSystemNumbersApi = async (
  params: SystemNumbersParams
): Promise<SystemNumbersResponse> => {
  try {
    const { search = "", page, limit } = params;
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/v2/phone/twilio/numbers/bought?page=${page}&limit=${limit}&search=${search}`,
      getAuthHeaders()
    );
    return response.data;
  } catch (error) {
    // Handle specific error types
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;

      // Handle rate limiting
      if (axiosError.response?.status === 429) {
        throw new Error("Rate limit exceeded. Please try again later.");
      }

      // Handle authentication errors
      if (axiosError.response?.status === 401) {
        throw new Error("Authentication failed. Please log in again.");
      }

      // Handle server errors
      if (axiosError.response?.status && axiosError.response.status >= 500) {
        throw new Error("Server error. Please try again later.");
      }

      // Handle API-specific errors
      if (axiosError.response?.data) {
        const errorMessage =
          axiosError.response.data.message || "Failed to fetch system numbers";
        throw new Error(errorMessage);
      }
    }

    // Generic error handling
    throw new Error(
      "Failed to fetch system numbers. Please check your connection and try again."
    );
  }
};

/**
 * Purchases a new phone number
 * @param purchaseData - Data required for purchasing a number
 * @returns Promise with purchased number data
 */
export const purchasePhoneNumberApi = async (purchaseData: any) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/v2/phone/twilio/numbers/buy`,
      purchaseData,
      getAuthHeaders()
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;

      if (axiosError.response?.data) {
        const errorMessage =
          axiosError.response.data.message || "Failed to purchase phone number";
        throw new Error(errorMessage);
      }
    }

    throw new Error("Failed to purchase phone number. Please try again.");
  }
};

/**
 * Assigns a phone number to a team member
 * @param assignData - Data required for assigning a number
 * @returns Promise with assignment result
 */
export const assignPhoneNumberApi = async (assignData: any) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/phone/assign-number`,
      assignData,
      getAuthHeaders()
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;

      if (axiosError.response?.data) {
        const errorMessage =
          axiosError.response.data.message || "Failed to assign phone number";
        throw new Error(errorMessage);
      }
    }

    throw new Error("Failed to assign phone number. Please try again.");
  }
};

/**
 * Revokes a phone number assignment
 * @param revokeData - Data required for revoking a number
 * @returns Promise with revocation result
 */
export const revokePhoneNumberApi = async (revokeData: any) => {
  try {
    const response = await axios.post(
      `${import.meta.env.VITE_API_BASE_URL}/phone/revoke-number`,
      revokeData,
      getAuthHeaders()
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;

      if (axiosError.response?.data) {
        const errorMessage =
          axiosError.response.data.message || "Failed to revoke phone number";
        throw new Error(errorMessage);
      }
    }

    throw new Error("Failed to revoke phone number. Please try again.");
  }
};

/**
 * Fetches available phone numbers for purchase
 * @param params - Parameters for fetching available numbers
 * @returns Promise with available numbers data
 */
export const fetchAvailableNumbersApi = async ({
  countryCode,
  areaCode,
  limit,
  voiceEnabled,
  smsEnabled,
  mmsEnabled,
  faxEnabled,
}: any) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_BASE_URL}/v2/phone/twilio/numbers/available?country_code=${countryCode}&area_code=${areaCode}&limit=${limit}&voice_enabled=${voiceEnabled}&sms_enabled=${smsEnabled}&mms_enabled=${mmsEnabled}&fax_enabled=${faxEnabled}`,
      {
        ...getAuthHeaders(),
        // params,
      }
    );
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<ErrorResponse>;

      if (axiosError.response?.data) {
        const errorMessage =
          axiosError.response.data.message ||
          "Failed to fetch available numbers";
        throw new Error(errorMessage);
      }
    }

    throw new Error("Failed to fetch available numbers. Please try again.");
  }
};
