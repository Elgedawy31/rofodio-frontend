import { useState } from "react";
import { AxiosRequestConfig } from "axios";
import { safeSubmit } from "@/utils/offlineQueue";
import { useServerStatusContext } from "@/contexts/ServerStatusContext";

interface UseSafeSubmitOptions {
  onSuccess?: (data: unknown) => void;
  onError?: (error: unknown) => void;
  onOfflineSubmit?: (data: unknown) => void;
}

/**
 * Custom hook for safely submitting forms even when the server is unavailable
 * @param options Configuration options
 * @returns Object with submit function and loading state
 */
export function useSafeSubmit<TData = unknown>(options: UseSafeSubmitOptions = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isQueued, setIsQueued] = useState(false);
  // @ts-expect-error status is not a valid property of useServerStatusContext
  const { status: serverStatus } = useServerStatusContext();

  /**
   * Submit data safely, handling offline scenarios
   * @param url API endpoint URL
   * @param method HTTP method
   * @param data Data to submit
   * @param config Additional Axios config
   * @returns Promise resolving to the response data
   */
  const submit = async <T = TData>(
    url: string,
    method: "post" | "patch" | "put" | "delete",
    data: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> => {
    setIsLoading(true);
    setError(null);
    setIsQueued(false);

    try {
      const response = await safeSubmit<T>(url, method, data, config);

      // Check if the response was queued (offline submission)
      if (response && typeof response === "object" && "_queued" in response) {
        setIsQueued(true);
        options.onOfflineSubmit?.(response);
      } else {
        options.onSuccess?.(response);
      }

      setIsLoading(false);
      return response;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      options.onError?.(error);
      setIsLoading(false);
      throw error;
    }
  };

  return {
    submit,
    isLoading,
    error,
    isQueued,
    isServerAvailable: serverStatus === "available",
    isServerChecking: serverStatus === "checking",
  };
}

/**
 * Hook for creating a safe form submission handler
 * @param url API endpoint URL
 * @param method HTTP method
 * @param options Configuration options
 * @returns Object with submit handler and state
 */
export function useFormSubmit<TData = unknown>(
  url: string,
  method: "post" | "patch" | "put" | "delete",
  options: UseSafeSubmitOptions = {}
) {
  const safeSubmitHook = useSafeSubmit<TData>(options);

  /**
   * Submit form data safely
   * @param data Data to submit
   * @param config Additional Axios config
   * @returns Promise resolving to the response data
   */
  const submitForm = async <T = TData>(data: unknown, config?: AxiosRequestConfig): Promise<T> => {
    return safeSubmitHook.submit<T>(url, method, data, config);
  };

  return {
    ...safeSubmitHook,
    submitForm,
  };
}
