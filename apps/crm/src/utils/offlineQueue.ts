import { AxiosRequestConfig } from "axios";
import { axiosInstance } from "@/lib/axios";
import { isServerUnavailable } from "./errorHandling";
import toast from "react-hot-toast";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

// Define the structure of a queued request
interface QueuedRequest {
  id: string;
  url: string;
  method: "post" | "patch" | "put" | "delete";
  data: unknown;
  config?: AxiosRequestConfig;
  timestamp: number;
  retryCount: number;
  maxRetries: number;
}

// In-memory queue for offline requests
let requestQueue: QueuedRequest[] = [];

// Flag to track if processing is already in progress
let isProcessingQueue = false;

// Local storage key for persisting the queue
const QUEUE_STORAGE_KEY = "offline_request_queue";

/**
 * Save the current queue to local storage
 */
function persistQueue(): void {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(requestQueue));
    } catch (error) {
      console.error("Failed to persist offline queue:", error);
    }
  }
}

/**
 * Load the queue from local storage
 */
function loadQueue(): void {
  if (typeof window !== "undefined") {
    try {
      const savedQueue = localStorage.getItem(QUEUE_STORAGE_KEY);
      if (savedQueue) {
        requestQueue = JSON.parse(savedQueue);
      }
    } catch (error) {
      console.error("Failed to load offline queue:", error);
    }
  }
}

/**
 * Process the queue of pending requests
 */
async function processQueue(): Promise<void> {
  // If already processing or queue is empty, do nothing
  if (isProcessingQueue || requestQueue.length === 0) return;

  isProcessingQueue = true;

  // Create a copy of the queue to process
  const currentQueue = [...requestQueue];

  // Show toast notification if there are items to process
  if (currentQueue.length > 0) {
    toast.loading(`Processing ${currentQueue.length} pending request(s)...`, {
      id: "process-queue-toast",
    });
  }

  let successCount = 0;
  let failureCount = 0;

  // Process each request in the queue
  for (const request of currentQueue) {
    try {
      // Attempt to send the request
      await axiosInstance({
        url: request.url,
        method: request.method,
        data: request.data,
        ...request.config,
        headers: {
          ...request.config?.headers,
          "x-offline-request": "true",
        },
      });

      // If successful, remove from queue
      requestQueue = requestQueue.filter((item) => item.id !== request.id);
      successCount++;
    } catch (error) {
      // If server is still unavailable, increment retry count
      if (isServerUnavailable(error)) {
        const updatedRequest = {
          ...request,
          retryCount: request.retryCount + 1,
        };

        // If max retries reached, remove from queue
        if (updatedRequest.retryCount >= updatedRequest.maxRetries) {
          requestQueue = requestQueue.filter((item) => item.id !== request.id);
          failureCount++;
        } else {
          // Otherwise update the retry count
          requestQueue = requestQueue.map((item) =>
            item.id === request.id ? updatedRequest : item
          );
        }
      } else {
        // If it's another error, remove from queue
        requestQueue = requestQueue.filter((item) => item.id !== request.id);
        failureCount++;
      }
    }
  }

  // Update local storage
  persistQueue();

  // Show result toast
  if (successCount > 0 || failureCount > 0) {
    toast.dismiss("process-queue-toast");

    if (successCount > 0 && failureCount === 0) {
      toast.success(
        `Successfully processed ${successCount} pending request(s)`
      );
    } else if (successCount > 0 && failureCount > 0) {
      toast.success(
        `Processed ${successCount} request(s), ${failureCount} failed`
      );
    } else {
      showErrorToast(`Failed to process ${failureCount} pending request(s)`);
    }
  }

  isProcessingQueue = false;
}

/**
 * Add a request to the offline queue
 */
export function queueRequest(
  url: string,
  method: "post" | "patch" | "put" | "delete",
  data: unknown,
  config?: AxiosRequestConfig,
  maxRetries = 5
): string {
  // Generate a unique ID for this request
  const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // Create the request object
  const request: QueuedRequest = {
    id,
    url,
    method,
    data,
    config,
    timestamp: Date.now(),
    retryCount: 0,
    maxRetries,
  };

  // Add to queue
  requestQueue.push(request);

  // Persist to local storage
  persistQueue();

  // Show toast notification
  toast.success("Request queued for when you're back online", {
    id: `queued-${id}`,
    duration: 3000,
  });

  return id;
}

/**
 * Get the current queue
 */
export function getQueue(): QueuedRequest[] {
  return [...requestQueue];
}

/**
 * Clear the queue
 */
export function clearQueue(): void {
  requestQueue = [];
  persistQueue();
}

/**
 * Initialize the offline queue system
 * This should be called when the application starts
 */
export function initOfflineQueue(): void {
  // Load any saved queue from local storage
  loadQueue();

  // Set up online/offline event listeners
  if (typeof window !== "undefined") {
    window.addEventListener("online", () => {
      // When we come back online, process the queue
      processQueue();
    });

    // Also set up a periodic check to process the queue
    setInterval(() => {
      if (navigator.onLine) {
        processQueue();
      }
    }, 60000); // Check every minute

    // Initial process if we're online
    if (navigator.onLine) {
      processQueue();
    }
  }
}

/**
 * Utility function to safely submit a form even when offline
 * @param url The API endpoint URL
 * @param method The HTTP method to use
 * @param data The data to send
 * @param config Additional Axios config
 * @returns A promise that resolves when the request is complete or queued
 */
export async function safeSubmit<T = unknown>(
  url: string,
  method: "post" | "patch" | "put" | "delete",
  data: unknown,
  config?: AxiosRequestConfig
): Promise<T> {
  try {
    // First try to submit normally
    const response = await axiosInstance({
      url,
      method,
      data,
      ...config,
    });

    return response.data;
  } catch (error) {
    // If server is unavailable, queue the request
    if (isServerUnavailable(error)) {
      queueRequest(url, method, data, config);

      // Return a mock response to allow the UI to update
      // This is a compromise - the data hasn't actually been saved yet
      return {
        success: true,
        message: "Your changes will be saved when you're back online",
        data: data,
        _queued: true,
      } as unknown as T;
    }

    // For other errors, rethrow
    throw error;
  }
}
