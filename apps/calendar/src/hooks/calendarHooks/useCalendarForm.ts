import axios from "axios";
import Cookies from "js-cookie";
import { RRule } from "rrule";

import {
  ConvertedAppointment,
  ConvertedEvent,
  FetchedAppointment,
  FetchedEvent,
} from "@rofodio/types/calendar";
import { User } from "@rofodio/types/auth";
import showToast from "@rofodio/utils/show-toast";

// Define the form data interface
interface CalendarFormProps {
  setAppointments: React.Dispatch<React.SetStateAction<ConvertedAppointment[]>>;
  setUserEvents: React.Dispatch<React.SetStateAction<ConvertedEvent[]>>;
  currentDate: Date;
}

// RRule weekday to JS day mapping type
type RRuleToJSDayMap = {
  [key: number]: number;
};

const useCalendarForm = ({
  setAppointments,
  setUserEvents,
  currentDate,
}: CalendarFormProps) => {
  const getExtendedDateRange = (baseDate: Date) => {
    const date = baseDate || new Date();

    // Start date: 2 months before the current month
    const rangeStart = new Date(date.getFullYear(), date.getMonth() - 2, 1);

    // End date: Last day of 2 months after the current month
    const rangeEnd = new Date(date.getFullYear(), date.getMonth() + 3, 0);

    return { rangeStart, rangeEnd };
  };

  const fetchAppointments = async (signal?: AbortSignal) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/appointments`,
        {
          headers: {
            Authorization: `Bearer ${Cookies.get("token")}`,
          },
          signal,
        }
      );

      const appointmentsData = Array.isArray(response.data.data)
        ? response.data.data
        : [];

      const convertedAppointments = appointmentsData.map(
        (apt: FetchedAppointment) => {
          const startDate = new Date(apt.startTime);
          startDate.setHours(0, 0, 0, 0);

          const endDate = new Date(apt.endTime);
          endDate.setHours(23, 59, 59, 999);

          const startTime = new Date(apt.startTime);
          const endTime = apt.endTime ? new Date(apt.endTime) : null;

          return {
            id: apt._id,
            eventStart: startDate,
            eventEnd: endDate,
            eventName: apt.title,
            eventColor: "purple",
            description: apt.description || "",
            status: "appointment",
            type: "appointment",
            bookingType: apt.bookingType || null,
            guestDetails: apt.guestDetails || null,
            meetingDetails: apt.meetingDetails || null,
            host: apt.host,
            originalTask: {
              id: apt._id,
              deadline: endTime ? endTime.toISOString() : undefined,
              startDate: startDate ? startTime.toISOString() : undefined,
              title: apt.title,
              description: apt.description || "",
              type: "appointment",
              attendees: apt.attendees || [],
              bookingType: apt.bookingType || null,
              guestDetails: apt.guestDetails || null,
              meetingDetails: apt.meetingDetails || null,
              host: apt.host,
              timezone: apt.timezone || "UTC",
            },
          };
        }
      );

      setAppointments(convertedAppointments);
    } catch (error) {
      if (!axios.isCancel(error)) {
        showToast("Error fetching appointments", "error");
      }
    }
  };

  const fetchUserEvents = async (signal?: AbortSignal) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/events/my-events`,
        {
          headers: {
            Authorization: `Bearer ${Cookies.get("token")}`,
          },
          signal,
        }
      );

      const eventsData = Array.isArray(response.data) ? response.data : [];

      // Get date range based on the current displayed month
      const { rangeStart, rangeEnd } = getExtendedDateRange(currentDate);

      const convertedEvents: ConvertedEvent[] = [];

      eventsData.forEach((evt: FetchedEvent) => {
        // Handle non-recurring events normally
        if (!evt.isRecurring && !evt.recurrencePattern) {
          const startDate = new Date(evt.startTime);
          startDate.setHours(0, 0, 0, 0);

          const endDate = new Date(evt.endTime);
          endDate.setHours(23, 59, 59, 999);

          convertedEvents.push({
            id: evt.id || evt._id || "",
            eventStart: startDate,
            eventEnd: endDate,
            eventName: evt.title,
            eventColor: "red",
            description: evt.description || "",
            status: "event",
            type: "event",
            title: evt.title,
            createdBy: evt.createdBy || ({} as User),
            originalTask: {
              id: evt.id || evt._id || "",
              deadline: evt.endTime,
              startDate: evt.startTime,
              title: evt.title,
              description: evt.description || "",
              type: "event",
              attendees: evt.attendees || [],
              externalAttendees: evt.externalAttendees || [],
              createdBy: evt.createdBy || ({} as User),
              isRecurring: false,
            },
          });
        }

        // Handle recurring events by expanding them
        else if (evt.recurrencePattern) {
          const generateCustomOccurrences = (
            evt: FetchedEvent,
            rule: any, // Using any for RRule to avoid type issues
            rangeStart: Date,
            rangeEnd: Date
          ) => {
            const occurrences: Date[] = [];
            const startDate = new Date(evt.startTime);

            // Determine the number of occurrences based on COUNT or a reasonable default
            const count = rule.options.count || 3; // Default to 3 if not specified

            for (let i = 0; i < count; i++) {
              let nextOccurrence: Date | undefined;

              switch (rule.options.freq) {
                case RRule.MONTHLY:
                  // Handle monthly recurrence with BYSETPOS and BYDAY
                  if (rule.options.bysetpos && rule.options.byweekday) {
                    const bysetpos = rule.options.bysetpos; // e.g., 2 (second occurrence)
                    const byweekday = rule.options.byweekday; // e.g., [RRule.MO] for Monday

                    // Calculate the target month and year
                    const targetMonth = startDate.getMonth() + i;
                    const targetYear =
                      startDate.getFullYear() + Math.floor(targetMonth / 12);
                    const adjustedMonth = targetMonth % 12;

                    // Get all days in the target month that match the BYDAY rule (e.g., all Mondays)
                    const matchingDays: Date[] = [];
                    const firstDayOfMonth = new Date(
                      targetYear,
                      adjustedMonth,
                      1
                    );
                    const lastDayOfMonth = new Date(
                      targetYear,
                      adjustedMonth + 1,
                      0
                    );

                    // Map RRule weekday values to JavaScript's getDay() values
                    // RRule: MO=0, TU=1, WE=2, TH=3, FR=4, SA=5, SU=6
                    // JS getDay(): SU=0, MO=1, TU=2, WE=3, TH=4, FR=5, SA=6
                    const rruleToJsDay: RRuleToJSDayMap = {
                      0: 1, // RRule.MO (0) -> JS Monday (1)
                      1: 2, // RRule.TU (1) -> JS Tuesday (2)
                      2: 3, // RRule.WE (2) -> JS Wednesday (3)
                      3: 4, // RRule.TH (3) -> JS Thursday (4)
                      4: 5, // RRule.FR (4) -> JS Friday (5)
                      5: 6, // RRule.SA (5) -> JS Saturday (6)
                      6: 0, // RRule.SU (6) -> JS Sunday (0)
                    };

                    // Convert RRule weekday values to JS getDay() values for comparison
                    const jsDays = byweekday.map(
                      (day: number | { weekday: number }) => {
                        const dayValue =
                          typeof day === "object" ? day.weekday : day;
                        return rruleToJsDay[dayValue];
                      }
                    );

                    for (
                      let d = new Date(firstDayOfMonth);
                      d <= lastDayOfMonth;
                      d.setDate(d.getDate() + 1)
                    ) {
                      if (jsDays.includes(d.getDay())) {
                        matchingDays.push(new Date(d));
                      }
                    }

                    // Select the nth matching day based on BYSETPOS (e.g., the second Monday)
                    if (Array.isArray(bysetpos) && bysetpos[0] === -1) {
                      nextOccurrence = matchingDays[matchingDays.length - 1];
                    } else if (
                      Array.isArray(bysetpos) &&
                      typeof bysetpos[0] === "number" &&
                      matchingDays.length >= bysetpos[0]
                    ) {
                      nextOccurrence = matchingDays[bysetpos[0] - 1];
                    } else {
                      continue; // Skip if there aren't enough matching days in the month
                    }
                  } else {
                    // Default monthly recurrence (no BYSETPOS or BYDAY)
                    nextOccurrence = new Date(startDate);
                    nextOccurrence.setMonth(startDate.getMonth() + i);
                  }
                  break;

                case RRule.YEARLY:
                  // For yearly, create a new date based on the original start date
                  nextOccurrence = new Date(startDate);
                  nextOccurrence.setFullYear(startDate.getFullYear() + i);
                  break;

                default:
                  continue; // Skip if not monthly or yearly
              }

              // Check if the occurrence is within the desired range
              if (
                nextOccurrence &&
                nextOccurrence >= rangeStart &&
                nextOccurrence <= rangeEnd
              ) {
                // Additional checks can be added here for specific monthly patterns like BYSETPOS or BYDAY
                occurrences.push(nextOccurrence);
              }
            }

            return occurrences;
          };

          try {
            // Extract the recurrence pattern parts
            const lines = evt.recurrencePattern?.split("\n") || [];
            let dtstartStr = null;
            let rruleStr = null;
            let exdateStr = null;

            for (const line of lines) {
              if (line.startsWith("DTSTART:")) {
                dtstartStr = line.substring(8);
              } else if (line.startsWith("RRULE:")) {
                rruleStr = line.substring(6);
              } else if (line.startsWith("EXDATE:")) {
                exdateStr = line.substring(7);
              }
            }

            // Parse the basic rule
            let rule;
            if (rruleStr) {
              rule = new RRule(RRule.parseString(rruleStr));
            } else if (evt.recurrencePattern) {
              // If no RRULE found, try parsing the whole pattern
              rule = new RRule(RRule.parseString(evt.recurrencePattern));
            } else {
              throw new Error("No recurrence pattern found");
            }

            let freq = RRule.DAILY; // Default to daily
            if (rruleStr) {
              const freqMatch = rruleStr.match(/FREQ=([^;]+)/);
              if (freqMatch) {
                switch (freqMatch[1]) {
                  case "WEEKLY":
                    freq = RRule.WEEKLY;
                    break;
                  case "MONTHLY":
                    freq = RRule.MONTHLY;
                    break;
                  case "YEARLY":
                    freq = RRule.YEARLY;
                    break;
                  default:
                    freq = RRule.DAILY;
                }
              }
              rule.options.freq = freq;
            }

            // Set proper start date
            let dtstartDate;
            if (dtstartStr) {
              try {
                // Parse ISO format like "20250302T070000Z"
                const year = parseInt(dtstartStr.substr(0, 4));
                const month = parseInt(dtstartStr.substr(4, 2)) - 1;
                const day = parseInt(dtstartStr.substr(6, 2));
                const hour = parseInt(dtstartStr.substr(9, 2));
                const minute = parseInt(dtstartStr.substr(11, 2));
                const second = parseInt(dtstartStr.substr(13, 2));

                dtstartDate = new Date(
                  Date.UTC(year, month, day, hour, minute, second)
                );
              } catch (parseError) {
                showToast(
                  "Error parsing DTSTART date. Please check the event details.",
                  "error"
                );
                dtstartDate = new Date(evt.startTime);
              }
            } else {
              dtstartDate = new Date(evt.startTime);
            }
            rule.options.dtstart = dtstartDate;

            // Generate all occurrences
            let occurrences: Date[] = [];

            // Use custom generation for monthly and yearly events
            if (
              rule.options.freq === RRule.MONTHLY ||
              rule.options.freq === RRule.YEARLY
            ) {
              occurrences = generateCustomOccurrences(
                evt,
                rule,
                rangeStart,
                rangeEnd
              );
            } else {
              // Use existing rule.between for daily and weekly events
              occurrences = rule.between(rangeStart, rangeEnd, true) || [];
            }

            // Parse excluded dates
            const excludedDates: Date[] = [];
            if (exdateStr) {
              const excludeDateStrings = exdateStr.split(",");
              for (const exdate of excludeDateStrings) {
                try {
                  const year = parseInt(exdate.substr(0, 4));
                  const month = parseInt(exdate.substr(4, 2)) - 1;
                  const day = parseInt(exdate.substr(6, 2));
                  const hour = parseInt(exdate.substr(9, 2));
                  const minute = parseInt(exdate.substr(11, 2));
                  const second = parseInt(exdate.substr(13, 2));

                  const excludeDate = new Date(
                    Date.UTC(year, month, day, hour, minute, second)
                  );
                  excludedDates.push(excludeDate);
                } catch (exError) {
                  showToast(
                    "Error parsing EXDATE . Please check the event details.",
                    "error"
                  );
                }
              }
            }

            // Calculate event duration (in milliseconds)
            const eventStart = new Date(evt.startTime);
            const eventEnd = new Date(evt.endTime);
            const durationMs = eventEnd.getTime() - eventStart.getTime();

            // Add a special indicator for recurring events
            const recurringLabel = " 🔄";
            const uniqueOccurrences = new Map<string, boolean>();

            // Filter out excluded dates and create events for each occurrence
            occurrences.forEach((date, index) => {
              // Skip excluded dates by checking if this date matches any exclusion
              const isExcluded = excludedDates.some((exDate) => {
                // For weekly recurring events, we need to match the exact occurrence
                if (rule.options.freq === RRule.WEEKLY) {
                  // Use full ISO string comparison with adjusted time
                  // Get both dates in the same format with the same hour/minute/second
                  const exDateFormatted = exDate.toISOString();
                  const dateFormatted = date.toISOString();

                  // Match the date part exactly for weekly events
                  return (
                    dateFormatted.split("T")[0] ===
                    exDateFormatted.split("T")[0]
                  );
                } else {
                  // For other recurrence types (daily, monthly, etc.)
                  // Compare the date parts only
                  const dateStr = date.toISOString().split("T")[0];
                  const exDateStr = exDate.toISOString().split("T")[0];
                  return dateStr === exDateStr;
                }
              });

              if (isExcluded) {
                return; // Skip this occurrence
              }

              // SPECIAL HANDLING FOR DAILY EVENTS WITH <24H DURATION
              const isDailyEvent = rule.options.freq === RRule.DAILY;
              const isShortDuration = durationMs < 24 * 60 * 60 * 1000;
              const newYear = date.getFullYear();
              const newMonth = date.getMonth();
              const newDay = date.getDate();

              // Extract time components from `rule.options.dtstart`
              const dtStart = rule.options.dtstart;
              const newHour = dtStart.getHours();
              const newMinute = dtStart.getMinutes();
              const newSecond = dtStart.getSeconds();

              // Create new Date object with date from `date` and time from `rule.options.dtstart`
              const adjustedStartDate = new Date(
                newYear,
                newMonth,
                newDay,
                newHour,
                newMinute,
                newSecond
              );

              // Calculate adjusted end date
              const adjustedEndDate = new Date(
                adjustedStartDate.getTime() + durationMs
              );

              // For daily events with duration < 24h, handle them separately
              if (isDailyEvent && isShortDuration) {
                // Calculate the end time for this occurrence
                // Extract date components from `date`
                // Create normalized dates - both on the same day
                const normalizedStartDate = new Date(date);
                normalizedStartDate.setHours(0, 0, 0, 0);

                // End date is the same day
                const normalizedEndDate = new Date(normalizedStartDate);

                // Create a unique ID with the date to avoid any filtering issues
                const dateStr = date.toISOString().split("T")[0];
                const occurrenceId = `${
                  evt.id || evt._id
                }_daily_${dateStr}_${index}`;

                // Directly push the event without any additional checks
                convertedEvents.push({
                  id: occurrenceId,
                  recurringEventId: evt.id || evt._id,
                  eventStart: normalizedStartDate,
                  eventEnd: normalizedEndDate,
                  // actualStart: evt.startTime,
                  // actualEnd: evt.deadline,
                  eventName: evt.title + recurringLabel,
                  eventColor: "red",
                  description: evt.description || "",
                  status: "event",
                  type: "event",
                  isRecurringInstance: true,
                  isDailyEvent: true,
                  forcedSameDay: true,
                  sameDayEvent: true,
                  originalTask: {
                    id: evt.id || evt._id || "",
                    deadline: adjustedEndDate
                      ? adjustedEndDate.toISOString()
                      : "",
                    startDate: adjustedStartDate
                      ? adjustedStartDate.toISOString()
                      : "",
                    title: evt.title,
                    description: evt.description || "",
                    type: "event",
                    attendees: evt.attendees || [],
                    externalAttendees: evt.externalAttendees || [],
                    createdBy: evt.createdBy || null,
                    isRecurring: true,
                    recurrencePattern: evt.recurrencePattern,
                    isRecurringInstance: true,
                    recurringEventId: evt.id || evt._id,
                    occurrenceIndex: index,
                    sameDayEvent: true,
                  },
                });

                // Skip the rest of processing for daily events
                return;
              }

              // For non-daily events or multi-day events, use the normal processing
              // Calculate the end time for this occurrence
              // let occurrenceEnd = new Date(date.getTime() + durationMs);

              // Get the difference in days between start and end dates (ignoring time)
              const getDayDifference = (date1: Date, date2: Date) => {
                const d1 = new Date(date1);
                const d2 = new Date(date2);
                // Reset times to compare just the dates
                d1.setHours(0, 0, 0, 0);
                d2.setHours(0, 0, 0, 0);

                // Calculate difference in days
                return Math.round(
                  (d2.getTime() - d1.getTime()) / (24 * 60 * 60 * 1000)
                );
              };

              // Calculate the intended day difference between original start and end
              const originalStart = new Date(evt.startTime);
              const originalEnd = new Date(evt.endTime);
              const intendedDayDifference = getDayDifference(
                originalStart,
                originalEnd
              );

              // For the current occurrence
              const currentDayDifference = getDayDifference(
                adjustedStartDate,
                adjustedEndDate
              );

              // If the date differences don't match, adjust the end date
              if (currentDayDifference > intendedDayDifference) {
                // Adjust to match the intended duration in days
                const adjustedEnd = new Date(date);
                adjustedEnd.setDate(
                  adjustedEnd.getDate() + intendedDayDifference
                );

                // Preserve the end time from the original event
                adjustedEnd.setHours(
                  originalEnd.getHours(),
                  originalEnd.getMinutes(),
                  originalEnd.getSeconds(),
                  originalEnd.getMilliseconds()
                );

                // Use the adjusted end date
                // occurrenceEnd = adjustedEnd;
              }

              // Use this more reliable way to check if dates are on the same day in local time zone
              const isSameDay = (date1: Date, date2: Date): boolean => {
                const d1 = new Date(
                  Date.UTC(
                    date1.getUTCFullYear(),
                    date1.getUTCMonth(),
                    date1.getUTCDate()
                  )
                );
                const d2 = new Date(
                  Date.UTC(
                    date2.getUTCFullYear(),
                    date2.getUTCMonth(),
                    date2.getUTCDate()
                  )
                );

                return d1.getTime() === d2.getTime();
              };

              // Check if this should be treated as a same-day event
              const forceSameDay = durationMs < 24 * 60 * 60 * 1000;
              const shouldTreatAsSameDay =
                forceSameDay || isSameDay(adjustedStartDate, adjustedEndDate);

              if (shouldTreatAsSameDay) {
                // Create normalized start date for grid display
                const normalizedStartDate = new Date(adjustedStartDate);
                normalizedStartDate.setHours(0, 0, 0, 0);
                // For same-day events, make both dates the same day in the calendar
                const normalizedEndDate = new Date(normalizedStartDate);

                // Only apply uniqueOccurrences filtering for MONTHLY events
                if (rule.options.freq === RRule.MONTHLY) {
                  const dateKey = normalizedStartDate
                    .toISOString()
                    .split("T")[0];
                  const uniqueKey = `${evt.id || evt._id}_${dateKey}`;

                  // If we've already processed this event for this date, skip it
                  if (uniqueOccurrences.has(uniqueKey)) {
                    return;
                  }

                  // Mark this date as processed for this event
                  uniqueOccurrences.set(uniqueKey, true);
                }

                convertedEvents.push({
                  id: `${evt.id || evt._id}_occurrence_${index}`,
                  recurringEventId: evt.id || evt._id,
                  eventStart: normalizedStartDate,
                  eventEnd: normalizedEndDate, // Same as start date, so it stays on one day
                  // actualStart: new Date(date),
                  // actualEnd: new Date(occurrenceEnd),
                  eventName: evt.title + recurringLabel,
                  eventColor: "red",
                  description: evt.description || "",
                  status: "event",
                  type: "event",
                  isRecurringInstance: true,
                  forcedSameDay: forceSameDay, // Mark if we forced it to be same day
                  sameDayEvent: true,
                  originalTask: {
                    id: evt.id || evt._id || "",
                    deadline: adjustedEndDate
                      ? adjustedEndDate.toISOString()
                      : "",
                    startDate: adjustedStartDate
                      ? adjustedStartDate.toISOString()
                      : "",
                    title: evt.title,
                    description: evt.description || "",
                    type: "event",
                    attendees: evt.attendees || [],
                    externalAttendees: evt.externalAttendees || [],
                    createdBy: evt.createdBy || null,
                    isRecurring: true,
                    recurrencePattern: evt.recurrencePattern,
                    isRecurringInstance: true,
                    recurringEventId: evt.id || evt._id,
                    occurrenceIndex: index,
                    sameDayEvent: true,
                  },
                });
              } else {
                // Multi-day event - use the original logic
                const normalizedStartDate = new Date(adjustedStartDate);
                normalizedStartDate.setHours(0, 0, 0, 0);

                const normalizedEndDate = new Date(adjustedEndDate);
                normalizedEndDate.setHours(23, 59, 59, 999);

                if (rule.options.freq === RRule.MONTHLY) {
                  const dateKey = normalizedStartDate
                    .toISOString()
                    .split("T")[0];
                  const uniqueKey = `${evt.id || evt._id}_${dateKey}`;

                  // If we've already processed this event for this date, skip it
                  if (uniqueOccurrences.has(uniqueKey)) {
                    return;
                  }

                  // Mark this date as processed for this event
                  uniqueOccurrences.set(uniqueKey, true);
                }

                convertedEvents.push({
                  id: `${evt.id || evt._id}_occurrence_${index}`,
                  recurringEventId: evt.id || evt._id,
                  eventStart: normalizedStartDate,
                  eventEnd: normalizedEndDate,
                  eventName: evt.title + recurringLabel,
                  eventColor: "red",
                  description: evt.description || "",
                  status: "event",
                  type: "event",
                  isRecurringInstance: true,
                  originalTask: {
                    id: evt.id || evt._id || "",
                    deadline: adjustedEndDate
                      ? adjustedEndDate.toISOString()
                      : "",
                    startDate: adjustedStartDate
                      ? adjustedStartDate.toISOString()
                      : "",
                    title: evt.title,
                    description: evt.description || "",
                    type: "event",
                    attendees: evt.attendees || [],
                    externalAttendees: evt.externalAttendees || [],
                    createdBy: evt.createdBy || null,
                    isRecurring: true,
                    recurrencePattern: evt.recurrencePattern,
                    isRecurringInstance: true,
                    recurringEventId: evt.id || evt._id,
                    occurrenceIndex: index,
                  },
                });
              }
            });
          } catch (error) {
            showToast(
              "Error parsing recurrence rule. Please check the event details.",
              "error"
            );

            // Fallback to showing just the original event if parsing fails
            const startDate = new Date(evt.startTime);
            startDate.setHours(0, 0, 0, 0);

            const endDate = new Date(evt.endTime);
            endDate.setHours(23, 59, 59, 999);

            convertedEvents.push({
              id: evt.id || evt._id || "",
              eventStart: startDate,
              eventEnd: endDate,
              eventName: `${evt.title} (Recurring - Error)`,
              eventColor: "red",
              description: evt.description || "",
              status: "event",
              type: "event",
              originalTask: {
                id: evt.id || evt._id || "",
                deadline: evt.endTime,
                startDate: evt.startTime,
                title: evt.title,
                description: evt.description || "",
                type: "event",
                attendees: evt.attendees || [],
                externalAttendees: evt.externalAttendees || [],
                createdBy: evt.createdBy || null,
                isRecurring: true,
                recurrencePattern: evt.recurrencePattern,
              },
            });
          }
        }
      });

      setUserEvents(convertedEvents);
    } catch (error) {
      if (!axios.isCancel(error)) {
        showToast("Error fetching user events", "error");
      }
    }
  };

  return {
    fetchAppointments,
    fetchUserEvents,
    getExtendedDateRange,
  };
};

export default useCalendarForm;
