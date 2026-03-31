import { ErrorResponse } from "@rofodio/ui/show-error-toast";
import { mainPath } from "@/types/constants";
import { AxiosError } from "axios";
import toast from "react-hot-toast";
import { destroyCookie } from "nookies";

/**
 * Determines if an error is due to server unavailability
 * @param error The error to check
 * @returns True if the error is due to server unavailability, false otherwise
 */
export function isServerUnavailable(error: unknown): boolean {
  if (!(error instanceof AxiosError)) return false;

  // Network errors (no response from server)
  if (error.code === "ECONNABORTED" || error.code === "ERR_NETWORK")
    return true;

  // Server errors (5xx)
  if (error.response?.status && error.response.status >= 500) return true;

  return false;
}

// Modern toast styles
const toastStyles = {
  duration: 4000,
  style: {
    background: "rgba(255, 255, 255, 0.95)",
    color: "#333",
    padding: "12px 16px",
    borderRadius: "12px",
    fontSize: "14px",
    maxWidth: "400px",
    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
    border: "1px solid rgba(0, 0, 0, 0.05)",
    backdropFilter: "blur(8px)",
  },
  success: {
    style: {
      background: "rgba(240, 253, 244, 0.95)",
      border: "1px solid rgba(16, 185, 129, 0.2)",
    },
  },
  error: {
    style: {
      background: "rgba(254, 242, 242, 0.95)",
      border: "1px solid rgba(239, 68, 68, 0.2)",
    },
  },
  loading: {
    style: {
      background: "rgba(239, 246, 255, 0.95)",
      border: "1px solid rgba(59, 130, 246, 0.2)",
    },
  },
};

/**
 * Handles API errors with appropriate user feedback
 * @param error The error to handle
 * @param fallbackMessage Optional fallback message if error details aren't available
 * @returns A formatted error message
 */
export function handleApiError(
  error: unknown,
  fallbackMessage = "An error occurred"
): string {
  // Server unavailability - don't show toast as requested
  if (isServerUnavailable(error)) {
    // We're not showing a toast for server unavailability as requested
    // Just return a message for internal use
    return "Server is currently unavailable";
  }

  // Axios errors
  if (error instanceof AxiosError) {
    // Handle authentication errors
    if (error.response?.status === 401) {
      const message = "Your session has expired. Please log in again.";
      destroyCookie(null, "token", { path: "/" });
      // Create an anchor element and trigger navigation
      const anchor = document.createElement("a");
      anchor.href = `${mainPath}/signin`;
      anchor.style.display = "none";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      toast.error(message, toastStyles);
      return message;
    }

    // Handle validation errors
    if (error.response?.status === 400 || error.response?.status === 422) {
      const message =
        error.response.data?.message ||
        "Validation error. Please check your input.";
      //   toast.error(message, toastStyles);
      return message;
    }

    // Handle forbidden errors
    if (error.response?.status === 403) {
      const message = "You do not have permission to perform this action.";

      // Prevent toast if URL includes "/crm/signin"
      if (!window.location.pathname.includes("/crm/signin")) {
        toast.error(message, toastStyles);
      }

      return message;
    }

    // Handle not found errors
    if (error.response?.status === 404) {
      const message = "The requested resource was not found.";
      toast.error(message, toastStyles);
      return message;
    }

    // Handle other HTTP errors
    const response = error.response?.data as ErrorResponse;
    if (response?.error) {
      const errorMessage = response?.error || "An error occurred";
      toast.error(errorMessage, toastStyles);
      return errorMessage;
    }

    if (error.message) {
      toast.error(error.message, toastStyles);
      return error.message;
    }
  }

  // Generic errors
  if (error instanceof Error) {
    toast.error(error.message, toastStyles);
    return error.message;
  }

  // Fallback
  toast.error(fallbackMessage, toastStyles);
  return fallbackMessage;
}

/**
 * Creates a retry function with exponential backoff for React Query
 * @param maxRetries Maximum number of retry attempts
 * @param baseDelay Base delay in milliseconds
 * @returns A function that determines whether to retry
 */
export function createRetryFn(maxRetries = 3, baseDelay = 1000) {
  return (failureCount: number, error: unknown) => {
    // Don't retry if we've reached the maximum number of retries
    if (failureCount >= maxRetries) return false;

    // Only retry if the server is unavailable
    if (!isServerUnavailable(error)) return false;

    // Calculate delay with exponential backoff and jitter
    const delay = Math.min(
      baseDelay * Math.pow(2, failureCount) * (0.8 + Math.random() * 0.4),
      30000 // Cap at 30 seconds
    );

    // Show a toast notification for retries
    toast.loading(
      `Reconnecting to server (attempt ${failureCount + 1}/${maxRetries})...`,
      {
        ...toastStyles,
        id: `retry-${failureCount}`,
        duration: delay,
      }
    );

    // Set timeout for the retry
    setTimeout(() => {}, delay);

    // Return true to indicate we want to retry
    return true;
  };
}

/**
 * React Query compatible error handler
 * @param error The error that occurred
 */
export function queryErrorHandler(error: unknown): void {
  //   handleApiError(error);
}

/**
 * Shows an offline notification to the user
 */
export function showOfflineNotification() {
  toast.error(
    "You appear to be offline. Please check your internet connection.",
    {
      ...toastStyles,
      duration: 5000,
      id: "offline-toast",
    }
  );
}

/**
 * Shows an online notification to the user
 */
export function showOnlineNotification() {
  toast.success("You are back online!", {
    ...toastStyles,
    duration: 3000,
    id: "online-toast",
  });
}
