import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import calendar from "dayjs/plugin/calendar";
import { CalendarDateTime, parseDate } from "@internationalized/date";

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

// Format date to show relative time like "2 hours ago"
export const convertToCalendarDateTime = (dateTimeStr: string | undefined) => {
  if (!dateTimeStr) return undefined;

  try {
    // For date-only strings (YYYY-MM-DD)
    if (dateTimeStr.length === 10) {
      return parseDate(dateTimeStr);
    }

    // For datetime strings, use dayjs to parse and then create a CalendarDateTime
    const date = dayjs(dateTimeStr);
    if (!date.isValid()) {
      console.error("Invalid date string:", dateTimeStr);
      return undefined;
    }

    // Create a CalendarDateTime object manually
    return new CalendarDateTime(
      date.year(),
      date.month() + 1, // dayjs months are 0-indexed, CalendarDateTime expects 1-indexed
      date.date(),
      date.hour(),
      date.minute(),
      date.second()
    );
  } catch (error) {
    console.error("Error converting datetime:", error, dateTimeStr);
    return undefined;
  }
};
