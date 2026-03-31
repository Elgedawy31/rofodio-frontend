/**
 * Date timezone utility functions using date-fns and date-fns-tz
 * Provides utilities for converting between local and UTC dates
 */

import { format, parseISO } from "date-fns";
import { toZonedTime, fromZonedTime } from "date-fns-tz";

/**
 * Converts a local Date or ISO string to a UTC ISO string
 * @param date - Local Date object or ISO string (from <input type="datetime-local">)
 * @returns UTC ISO string or empty string if input is invalid
 * @example toUtcIso("2025-05-21T01:51")
 */
export const toUtcIso = (date: Date | string | null | undefined): string => {
  // Return empty string if date is null or undefined
  if (!date) {
    return "";
  }

  try {
    // Get the user's local timezone
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    // If date is a string, parse it to a Date object
    const dateObj = typeof date === "string" ? parseISO(date) : date;

    // Convert the local date to UTC
    const utcDate = fromZonedTime(dateObj, timezone);

    // Return the UTC date as an ISO string
    return utcDate.toISOString();
  } catch (error) {
    console.error("Error converting local date to UTC ISO string:", error);
    return "";
  }
};

/**
 * Converts a UTC ISO string to a formatted local date string
 * @param utcIso - UTC ISO string
 * @param formatStr - Optional format string (default: 'yyyy-MM-dd HH:mm')
 * @returns Formatted local date string or empty string if input is invalid
 * @example fromUtcToLocalString("2025-05-21T01:51:00Z", "yyyy-MM-dd HH:mm")
 */
export const fromUtcToLocalString = (
  utcIso: string | null | undefined,
  formatStr: string = "yyyy-MM-dd HH:mm"
): string => {
  // Return empty string if utcIso is null or undefined
  if (!utcIso) {
    return "";
  }

  try {
    // Get the user's local timezone
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    // Parse the UTC ISO string to a Date object
    const utcDate = parseISO(utcIso);

    // Convert the UTC date to the local timezone
    const localDate = toZonedTime(utcDate, timezone);

    // Format the local date according to the provided format string
    return format(localDate, formatStr);
  } catch (error) {
    console.error("Error converting UTC date to local string:", error);
    return "";
  }
};
