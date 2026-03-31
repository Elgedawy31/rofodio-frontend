// "use client";
import { useApi } from "@/hooks/useApi";

const { useGetQuery, usePatchMutation } = useApi();

export type SettingsResponse = {
  status: string;
  data: {
    posting: {
      schedule: {
        enabled: boolean;
        frequency: string;
        timesPerDay: number;
        timeZone: string;
        customSchedule: any[];
      };
      autoPost: boolean;
    };
    content: {
      pattern: "random" | "ordered";
      preferredCategories: any[];
    };
    id: string;
    modifiedBy: {
      id: string;
      email: string;
      fullName: string;
    };
    createdAt: string;
    updatedAt: string;
    allowedDomains: string[];
  };
};

export type SystemNotificationsResponse = {
  id: string;
  title: string;
  description: string;
  createdAt: string;
};
const getSettings = () => {
  const { data, isPending, isError, error, isSuccess } =
    useGetQuery<SettingsResponse>("/system/settings");
  return { data, isPending, isError, error, isSuccess };
};
const getSystemNotifications = () => {
  const { data, isPending, isError, error, isSuccess } =
    useGetQuery<SystemNotificationsResponse>("/system/notifications");
  return { data, isPending, isError, error, isSuccess };
};

const editSettingsMutation = () => {
  const {
    mutateAsync: editSettings,
    isPending,
    error,
    isError,
    isSuccess,
  } = usePatchMutation("/system/settings");
  return {
    editSettings,
    isPending,
    error,
    isError,
    isSuccess,
  };
};

export { getSettings, getSystemNotifications, editSettingsMutation };
