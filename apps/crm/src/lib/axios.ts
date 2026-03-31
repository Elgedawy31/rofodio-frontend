import { API_URL, mainPath } from "@/types/constants";
import axios from "axios";
import { parseCookies } from "nookies";
import {
  //   handleApiError,
  isServerUnavailable,
  showOfflineNotification,
  showOnlineNotification,
} from "@/utils/errorHandling";

export const axiosInstance = axios.create({
  baseURL: `${API_URL}`,
  headers: {
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use((config) => {
  const cookies = parseCookies();
  const token = cookies.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Track online status
let isOnline = true;

// Check if we're in a browser environment
const isBrowser = typeof window !== "undefined";

// Add online/offline event listeners if in browser
if (isBrowser) {
  window.addEventListener("online", () => {
    if (!isOnline) {
      isOnline = true;
      showOnlineNotification();
    }
  });

  window.addEventListener("offline", () => {
    isOnline = false;
    showOfflineNotification();
  });
}

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Skip error handling for silent requests (like health checks)
    const isSilentRequest =
      error.config?.headers?.["x-silent-request"] === "true";

    if (!isSilentRequest) {
      // Handle server unavailability
      if (isServerUnavailable(error) && isBrowser) {
        // Log the error for debugging
        console.error("Server unavailable:", error);

        // Navigate to server-unavailable page
        if (typeof window !== "undefined") {
          // window.location.href = "/server-unavailable";
          const anchor = document.createElement("a");
          anchor.href = `${mainPath}/server-unavailable`;
          anchor.style.display = "none";
          document.body.appendChild(anchor);
          anchor.click();
          document.body.removeChild(anchor);
        }

        // Don't show toast for server unavailability
        return Promise.reject(new Error("Server is currently unavailable"));
      }
      // Handle other errors
      //   else {
      //     handleApiError(error);
      //   }
    }

    // Always reject the promise so that the error can be handled by the caller
    return Promise.reject(error);
  }
);

export default axiosInstance;
