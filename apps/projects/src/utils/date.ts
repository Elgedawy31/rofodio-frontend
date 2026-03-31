import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import calendar from "dayjs/plugin/calendar";

dayjs.extend(relativeTime);
dayjs.extend(calendar);

// Format date to show "Today", "Yesterday", or a specific date format
export const formatDay = (date: string): string => {
  const now = dayjs();
  const inputDate = dayjs(date);

  if (inputDate.isSame(now, "day")) {
    return "Today";
  }

  if (inputDate.isSame(now.subtract(1, "day"), "day")) {
    return "Yesterday";
  }

  // For dates within the last week
  if (now.diff(inputDate, "day") <= 7) {
    return inputDate.fromNow(); // "5 days ago"
  }

  // Same year
  if (inputDate.isSame(now, "year")) {
    return inputDate.format("MMM D"); // "Jan 29"
  }

  // Different year
  return inputDate.format("MMM D, YYYY"); // "Jan 29, 2025"
};

// Format date to show relative time like "2 hours ago"
export const formatRelativeTime = (date: string): string => {
  const inputDate = dayjs(date);
  return inputDate.fromNow(); // "2 hours ago", "5 minutes ago", "just now", etc.
};
