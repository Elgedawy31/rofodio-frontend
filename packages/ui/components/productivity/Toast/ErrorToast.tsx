import { AxiosError } from "axios";
import toast from "react-hot-toast";

export interface ErrorResponse {
  message?: string;
  error?: string;
  data?: {
    error: string;
  };
}

export const showErrorToast = (error: unknown) => {
  // 1. First check if it's an AxiosError with response data
  const isAxiosError = (err: any): err is AxiosError => {
    return err.isAxiosError || err instanceof AxiosError;
  };

  if (isAxiosError(error) && error.response?.data) {
    const response = error.response.data;
    console.log("Axios error response:", response);

    // Handle ErrorResponse structure
    if (typeof response === 'object' && response !== null) {
      const errResponse = response as ErrorResponse;
      const message = errResponse.error || errResponse.message || errResponse.data?.error;
      if (message) {
        toast.error(message);
        return;
      }
    }

    // Handle string responses
    if (typeof response === 'string') {
      toast.error(response);
      return;
    }
  }

  // 2. Handle non-Axios errors that might match ErrorResponse
  if (typeof error === 'object' && error !== null) {
    const potentialError = error as ErrorResponse;
    const message = potentialError.error || potentialError.message || potentialError.data?.error;
    if (message) {
      toast.error(message);
      return;
    }
  }

  // 3. Fallback for other error types
  console.error("Unknown error type:", error);
  toast.error(
    error instanceof Error ? error.message : "An unknown error occurred"
  );
};