import { keepPreviousData } from "@tanstack/react-query";
import { useApi } from "@/hooks/useApi";
import { queryClient } from "@/lib/react-query";
import { LocationFormData } from "@/lib/schemas/location.schema";
import { BaseResponse, Pagination } from "@/types/response.types";
import { Project } from "@/types/project.type";

const { useGetQuery, usePostMutation, usePatchMutation, useDeleteMutation } = useApi();

const LOCATIONS_QUERY_KEY = "/locations" as const;

export interface LocationsResponse extends BaseResponse<Location[]> {
  pagination: Pagination;
}
export interface LocationResponse extends BaseResponse<Location> {
  pagination: null;
}

// export interface Project {
//   _id: string;
//   name: string;
//   description: string;
//   status: "in_progress" | "completed" | "pending";
//   area: string;
//   type: string;
//   budget: number;
//   startDate: string;
//   endDate: string;
// }

export interface Location {
  _id: string;
  name: string;
  type: "residential" | "commercial" | "industrial" | "retail" | "warehouse" | "office";
  address: {
    line1: string;
    line2?: string;
    country: string;
    city: string;
    state: string;
    zipCode: string;
  };
  coords?: {
    lat: string;
    lng: string;
  };
  accessInstructions: string;
  owner: {
    name: {
      title: string;
      first: string;
      last: string;
    };
    contacts: {
      email: string;
      phone?: string;
    };
    _id: string;
  };
  parkingAvailability: boolean;
  workingHours: {
    [key in "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday"]: {
      open: string;
      close: string;
      closed: boolean;
    };
  };
  projects: Project[];
  createdAt: string;
  updatedAt: string;
  totalJobs: number;
  __v: number;
}

export const useLocations = ({
  page = 1,
  limit = 10,
  search,
  owner,
}: {
  page?: number;
  limit?: number;
  search?: string;
  owner?: string;
}) => {
  const queryParams = new URLSearchParams();

  if (page) queryParams.set("page", page.toString());
  if (limit) queryParams.set("limit", limit.toString());
  if (search) queryParams.set("search", search);
  if (owner) queryParams.set("owner", owner);

  const queryKey = `${LOCATIONS_QUERY_KEY}?${queryParams.toString()}`;

  const { data, isPending, isError, error } = useGetQuery<LocationsResponse>(queryKey, undefined, {
    placeholderData: keepPreviousData,
  });

  return { data, isPending, isError, error };
};

export const useLocation = (id: string, enabled = true) => {
  const { data, isPending, isError, error } = useGetQuery<LocationResponse>(`${LOCATIONS_QUERY_KEY}/${id}`, undefined, {
    enabled,
  });

  return { data, isPending, isError, error };
};

export const useCreateLocation = () => {
  const {
    mutateAsync: createLocation,
    isPending,
    error,
  } = usePostMutation<Location, LocationFormData>(LOCATIONS_QUERY_KEY, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === LOCATIONS_QUERY_KEY || queryKey.startsWith(`${LOCATIONS_QUERY_KEY}?`);
        },
        exact: false,
      });
    },
  });

  return { createLocation, isPending, error };
};

export const useUpdateLocation = (id: string) => {
  const {
    mutateAsync: updateLocation,
    isPending,
    error,
  } = usePatchMutation<Location, Partial<LocationFormData>>(`${LOCATIONS_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return (
            queryKey === LOCATIONS_QUERY_KEY ||
            queryKey === `${LOCATIONS_QUERY_KEY}/${id}` ||
            queryKey.startsWith(`${LOCATIONS_QUERY_KEY}?`)
          );
        },
        exact: false,
      });
    },
  });

  return { updateLocation, isPending, error };
};

export const useDeleteLocation = ({ id }: { id: string }) => {
  const {
    mutateAsync: deleteLocation,
    isPending,
    error,
    isError,
    isSuccess,
  } = useDeleteMutation<void>(`${LOCATIONS_QUERY_KEY}/${id}`, {
    onSuccess: () => {
      queryClient.refetchQueries({
        predicate: (query) => {
          const queryKey = query.queryKey[0] as string;
          return queryKey === LOCATIONS_QUERY_KEY || queryKey.startsWith(`${LOCATIONS_QUERY_KEY}?`);
        },
        exact: false,
      });
    },
  });

  return {
    deleteLocation,
    isPending,
    error,
    isError,
    isSuccess,
  };
};
