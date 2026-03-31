import { useMutation, useQuery, UseQueryOptions, UseMutationOptions } from "@tanstack/react-query";
import { AxiosError, AxiosRequestConfig } from "axios";
import { axiosInstance } from "@/lib/axios";
import { queryErrorHandler } from "@/utils/errorHandling";

type HttpMethod = "get" | "post" | "patch" | "delete";

export function useApi() {
  async function fetchData<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await axiosInstance.get<T>(url, config);
    return response.data;
  }

  async function mutateData<T>({
    url,
    method,
    data,
    config,
  }: {
    url: string;
    method: HttpMethod;
    data?: unknown;
    config?: AxiosRequestConfig;
  }): Promise<T> {
    let response;
    if (method === "delete") {
      response = await axiosInstance.delete<T>(url, { ...config, data });
    } else {
      response = await axiosInstance[method]<T>(url, data, config);
    }
    return response.data;
  }

  return {
    useGetQuery: <TData = unknown, TError = AxiosError>(
      url: string,
      config?: AxiosRequestConfig,
      options?: Omit<
        UseQueryOptions<TData, TError, TData, [string, AxiosRequestConfig | undefined]>,
        "queryKey" | "queryFn"
      >
    ) => {
      // Create a wrapped options object with our error handling
      const wrappedOptions = {
        ...options,
      };

      return useQuery<TData, TError, TData, [string, AxiosRequestConfig | undefined]>({
        queryKey: [url, config],
        queryFn: ({ queryKey: [url, config] }) => fetchData<TData>(url, config),
        ...wrappedOptions,
        // Handle errors in the component using the query
      });
    },

    usePostMutation: <TData = unknown, TVariables = unknown, TError = AxiosError>(
      url: string,
      options?: Omit<UseMutationOptions<TData, TError, TVariables>, "mutationFn">
    ) => {
      // Create a wrapped options object with our error handling
      const wrappedOptions: Omit<UseMutationOptions<TData, TError, TVariables>, "mutationFn"> = {
        ...options,
        onError: (error, variables, context) => {
          // Use our custom error handler
          queryErrorHandler(error);
          // Call the original onError if provided
          if (options?.onError) {
            options.onError(error, variables, context);
          }
        },
      };

      return useMutation<TData, TError, TVariables>({
        mutationFn: (data: TVariables) => {
          const config: AxiosRequestConfig = {};
          if (data instanceof FormData) {
            config.headers = { "Content-Type": "multipart/form-data" };
          }
          return mutateData<TData>({ url, method: "post", data, config });
        },
        ...wrappedOptions,
      });
    },

    usePatchMutation: <TData = unknown, TVariables = unknown, TError = AxiosError>(
      url: string,
      options?: Omit<UseMutationOptions<TData, TError, TVariables>, "mutationFn">
    ) => {
      // Create a wrapped options object with our error handling
      const wrappedOptions: Omit<UseMutationOptions<TData, TError, TVariables>, "mutationFn"> = {
        ...options,
        onError: (error, variables, context) => {
          // Use our custom error handler
          queryErrorHandler(error);
          // Call the original onError if provided
          if (options?.onError) {
            options.onError(error, variables, context);
          }
        },
      };

      return useMutation<TData, TError, TVariables>({
        mutationFn: (data: TVariables) => {
          const config: AxiosRequestConfig = {};
          if (data instanceof FormData) {
            config.headers = { "Content-Type": "multipart/form-data" };
          }
          return mutateData<TData>({ url, method: "patch", data, config });
        },
        ...wrappedOptions,
      });
    },

    useDeleteMutation: <TData = unknown, TVariables = unknown, TError = AxiosError>(
      url: string,
      options?: Omit<UseMutationOptions<TData, TError, TVariables>, "mutationFn">
    ) => {
      // Create a wrapped options object with our error handling
      const wrappedOptions: Omit<UseMutationOptions<TData, TError, TVariables>, "mutationFn"> = {
        ...options,
        onError: (error, variables, context) => {
          // Use our custom error handler
          queryErrorHandler(error);
          // Call the original onError if provided
          if (options?.onError) {
            options.onError(error, variables, context);
          }
        },
      };

      return useMutation<TData, TError, TVariables>({
        mutationFn: (data?: TVariables) => mutateData<TData>({ url, method: "delete", data }),
        ...wrappedOptions,
      });
    },
  };
}
