import { useCallback } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import {
  convertMeetingsToEvents,
  convertProjectsToEvents,
  normalizeDate,
} from "../../utils/calendarHelper";
import {
  Account,
  CalendarProject,
  CombinedGeneralEvent,
  ConvertedAppointment,
  ConvertedEvent,
  ConvertedGoogleEvent,
  GoogleCalendarEvent,
  ScheduledMeetingForCal,
} from "@rofodio/types/calendar";
import { useNavigate } from "react-router-dom";
import showToast from "@rofodio/utils/show-toast";
interface DateRange {
  startDate: Date;
  endDate: Date;
}

interface AppointmentToDelete {
  id?: string;
  originalTask?: {
    id?: string;
  };
  _id?: string;
}

interface useCalendarEventsProps {
  accounts: Account[];
  appointments: ConvertedAppointment[];
  currentDate: Date;
  events: ConvertedEvent[];
  projects: CalendarProject[];
  selectedAccount: string;
  setGoogleEvents: React.Dispatch<React.SetStateAction<ConvertedGoogleEvent[]>>;
  googleEvents: ConvertedGoogleEvent[];
  setAccounts: React.Dispatch<React.SetStateAction<Account[]>>;
  setAppointments: React.Dispatch<React.SetStateAction<ConvertedAppointment[]>>;
  setRefreshTrigger: React.Dispatch<React.SetStateAction<number>>;
  showProjects: boolean;
  activeFilter: string;
  showMeetings: boolean;
  meetings: ScheduledMeetingForCal[];
  userEvents: ConvertedEvent[];
}
export const useCalendarEvents = ({
  currentDate,
  selectedAccount,
  setGoogleEvents,
  events,
  googleEvents,
  appointments,
  userEvents,
  showProjects,
  projects,
  showMeetings,
  meetings,
  activeFilter,
  setAccounts,
  setAppointments,
  setRefreshTrigger,
}: useCalendarEventsProps) => {
  const navigate = useNavigate();
  const getExtendedDateRange = (baseDate: Date): DateRange => {
    const date = baseDate || new Date();

    // Start date: 2 months before the current month
    const startDate = new Date(date.getFullYear(), date.getMonth() - 2, 1);

    // End date: Last day of 2 months after the current month
    const endDate = new Date(date.getFullYear(), date.getMonth() + 3, 0);

    return { startDate, endDate };
  };

  const listGoogleEvents = async (signal?: AbortSignal) => {
    try {
      const accounts = JSON.parse(
        localStorage.getItem("googleAccounts") || "[]"
      );

      if (!accounts.length || !selectedAccount) {
        setGoogleEvents([]);
        return;
      }

      const { startDate, endDate } = getExtendedDateRange(currentDate);

      if (selectedAccount === "all" && accounts.length > 1) {
        const allEvents = await Promise.allSettled(
          accounts.map(async (account: Account) => {
            try {
              const tokenExpiry = new Date(account.tokenExpiry);
              if (tokenExpiry <= new Date()) {
                const updatedAccounts = accounts.filter(
                  (acc: Account) => acc.email !== account.email
                );
                localStorage.setItem(
                  "googleAccounts",
                  JSON.stringify(updatedAccounts)
                );
                setAccounts(updatedAccounts);

                if (updatedAccounts.length === 0) {
                  navigate("/teamApp/profile");
                }
                return [];
              }

              // const firstDayOfPreviousMonth = new Date(
              //     currentDate.getFullYear(),
              //     currentDate.getMonth() - 1,
              //     1
              // );
              // const fourMonthsLater = new Date(firstDayOfPreviousMonth);
              // fourMonthsLater.setMonth(fourMonthsLater.getMonth() + 4);

              const response = await axios.get(
                "https://www.googleapis.com/calendar/v3/calendars/primary/events",
                {
                  headers: {
                    Authorization: `Bearer ${account.token}`,
                  },
                  params: {
                    timeMin: startDate.toISOString(),
                    timeMax: endDate.toISOString(),
                    showDeleted: false,
                    singleEvents: true,
                    maxResults: 250,
                    orderBy: "startTime",
                  },
                  signal,
                }
              );

              return response.data.items.map((event: GoogleCalendarEvent) => ({
                ...event,
                accountEmail: account.email,
              }));
            } catch (error) {
              if (axios.isAxiosError(error) && error.response?.status === 401) {
                const updatedAccounts = accounts.filter(
                  (acc: Account) => acc.email !== account.email
                );
                localStorage.setItem(
                  "googleAccounts",
                  JSON.stringify(updatedAccounts)
                );
                setAccounts(updatedAccounts);

                if (updatedAccounts.length === 0) {
                  navigate("/teamApp/profile");
                }
              }
              showToast(
                `Error fetching events for account ${account.email}: ${error}`,
                "error"
              );
              return [];
            }
          })
        );

        const combinedEvents = allEvents
          .filter((result) => result.status === "fulfilled")
          .flatMap((result) => result.value)
          .map(formatGoogleEvent);

        setGoogleEvents(combinedEvents as ConvertedGoogleEvent[]);
        return;
      }

      // Single account logic
      const account = accounts.find(
        (acc: Account) => acc.email === selectedAccount
      );
      if (!account?.token) {
        setGoogleEvents([]);
        return;
      }

      // const firstDayOfPreviousMonth = new Date(
      //     currentDate.getFullYear(),
      //     currentDate.getMonth() - 1,
      //     1
      // );
      // const fourMonthsLater = new Date(firstDayOfPreviousMonth);
      // fourMonthsLater.setMonth(fourMonthsLater.getMonth() + 4);

      const response = await axios.get(
        "https://www.googleapis.com/calendar/v3/calendars/primary/events",
        {
          headers: {
            Authorization: `Bearer ${account.token}`,
          },
          params: {
            timeMin: startDate.toISOString(),
            timeMax: endDate.toISOString(),
            showDeleted: false,
            singleEvents: true,
            maxResults: 250,
            orderBy: "startTime",
          },
          signal,
        }
      );

      const googleEvents = response.data.items.map(formatGoogleEvent);
      setGoogleEvents(googleEvents);
    } catch (error) {
      if (!axios.isCancel(error)) {
        showToast("Error fetching Google Calendar events:", "error");
        setGoogleEvents([]);
      }
    }
  };

  const formatGoogleEvent = (
    event: GoogleCalendarEvent
  ): CombinedGeneralEvent => {
    const eventStart = normalizeDate(
      event.start.dateTime
        ? new Date(event.start.dateTime)
        : event.start.date
          ? new Date(event.start.date)
          : new Date() // Default to current date if both are undefined
    );

    const eventEnd = normalizeDate(
      event.end.dateTime
        ? new Date(event.end.dateTime)
        : event.end.date
          ? new Date(event.end.date)
          : new Date()
    );

    if (event.start.date && event.end.date) {
      eventEnd.setDate(eventEnd.getDate() - 1);
    }

    const isSameDayDiffTime = (date1: Date, date2: Date) => {
      const sameDay =
        date1.getFullYear() === date2.getFullYear() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getDate() === date2.getDate();

      if (sameDay && event.end.dateTime) {
        return event.end.dateTime;
      } else {
        return eventEnd.toISOString();
      }
    };

    return {
      id: event.id,
      eventStart: eventStart,
      eventEnd: eventEnd,
      eventName: event.summary,
      eventColor: "indigo",
      description: event.description || "",
      status: "google",
      type: "google",
      originalTask: {
        id: event.id,
        deadline: isSameDayDiffTime(eventStart, eventEnd),
        startDate: event.start.dateTime || event.start.date,
        title: event.summary,
        description: event.description || "",
        type: "google",
        attendees: event.attendees || [],
      },
    };
  };

  const handleDeleteAppointment = async (
    appointmentToDelete: string | AppointmentToDelete
  ): Promise<boolean> => {
    try {
      const appointmentId =
        typeof appointmentToDelete === "string"
          ? appointmentToDelete
          : appointmentToDelete?.id ||
            appointmentToDelete?.originalTask?.id ||
            appointmentToDelete?._id;

      if (!appointmentId) {
        showToast("Error: No valid appointment ID found", "error");
        return false;
      }

      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/appointments/${appointmentId}`,
        {
          headers: {
            Authorization: `Bearer ${Cookies.get("token")}`,
          },
        }
      );

      setAppointments(appointments.filter((apt) => apt.id !== appointmentId));
      setRefreshTrigger((prev) => prev + 1);

      return true;
    } catch (error) {
      if (error instanceof Error) {
        showToast("Error cancelling appointment:", "error");
      } else {
        showToast("Error: Unknown error occurred", "error");
      }
      return false;
    }
  };

  const handleDeleteEvent = async (
    eventToDelete: ConvertedEvent,
    deleteOption = "all"
  ) => {
    try {
      const eventId =
        typeof eventToDelete === "string"
          ? eventToDelete
          : eventToDelete?.id ||
            eventToDelete?._id ||
            eventToDelete?.originalTask?.id ||
            eventToDelete?.originalTask?._id;

      if (!eventId) {
        showToast("Error: No valid event ID found", "error");
        return false;
      }

      // Check if this is a recurring event
      const isRecurring =
        eventToDelete?.originalTask?.isRecurring ||
        eventToDelete?.originalTask?.recurrencePattern;

      if (isRecurring && deleteOption === "single") {
        try {
          // Get the recurrence pattern from the event
          const recurrencePattern =
            eventToDelete?.originalTask?.recurrencePattern;

          if (!recurrencePattern) {
            throw new Error("No recurrence pattern found in event");
          }

          // Extract the frequency (FREQ) from the recurrence pattern
          const freqMatch = recurrencePattern.match(/FREQ=(\w+)/);
          const frequency = freqMatch ? freqMatch[1] : null; // FREQ can be DAILY, WEEKLY, MONTHLY, or YEARLY
          const isBYDAY = recurrencePattern.includes("BYDAY");
          let formattedDate;

          if (frequency === "MONTHLY") {
            // Use UTC-based EXDATE calculation for monthly events
            const specificDate = eventToDelete.specificDate
              ? new Date(eventToDelete.specificDate)
              : new Date();
            const eventStart = eventToDelete.eventStart
              ? new Date(eventToDelete.eventStart)
              : new Date();

            // Extract the UTC date components
            const year = eventStart.getUTCFullYear();
            let month, day;
            if (isBYDAY) {
              month = String(specificDate.getUTCMonth() + 1).padStart(2, "0");
              day = String(specificDate.getUTCDate()).padStart(2, "0");
            } else {
              month = String(eventStart.getUTCMonth() + 1).padStart(2, "0");
              day = String(eventStart.getUTCDate()).padStart(2, "0");
            }

            // Extract the original time from DTSTART
            const dtStartMatch = recurrencePattern.match(
              /DTSTART:(\d{8}T\d{6}Z)/
            );
            const originalTime = dtStartMatch
              ? dtStartMatch[1].substring(9)
              : "000000Z";

            // Format the EXDATE in the correct format (YYYYMMDDTHHMMSSZ)
            formattedDate = `${year}${month}${day}T${originalTime}`;
          } else if (frequency === "YEARLY") {
            // Use specificDate for yearly events to get the correct year
            const specificDate = eventToDelete.specificDate
              ? new Date(eventToDelete.specificDate)
              : new Date();
            const eventStart = eventToDelete.eventStart
              ? new Date(eventToDelete.eventStart)
              : new Date();
            // Extract the local date components from specificDate
            const year = specificDate.getFullYear();
            const month = String(specificDate.getUTCMonth() + 1).padStart(
              2,
              "0"
            );
            const day = String(eventStart.getUTCDate()).padStart(2, "0");

            // Extract the original time from DTSTART
            const dtStartMatch = recurrencePattern.match(
              /DTSTART:(\d{8}T\d{6}Z)/
            );
            const originalTime = dtStartMatch
              ? dtStartMatch[1].substring(9)
              : "000000Z";

            // Format the EXDATE in the correct format (YYYYMMDDTHHMMSSZ)
            formattedDate = `${year}${month}${day}T${originalTime}`;
          } else {
            // Use local timezone-based EXDATE calculation for daily and weekly events
            let occurrenceDate = null;

            // First check specificDate directly on event or originalTask
            if (eventToDelete?.specificDate) {
              occurrenceDate = eventToDelete.specificDate;
            } else if (eventToDelete?.originalTask?.specificDate) {
              occurrenceDate = eventToDelete.originalTask.specificDate;
            }

            // If no specificDate, prompt for manual input
            if (!occurrenceDate) {
              showToast(
                "No specific date found. Please enter the date to exclude.",
                "error"
              );
              const dateStr = prompt(
                "Please enter the date to exclude (YYYY-MM-DD):"
              );
              if (!dateStr) {
                return false;
              }
              occurrenceDate = dateStr;
            }

            // We have a date to work with
            const dateToExclude = new Date(occurrenceDate);

            // Extract the original time from DTSTART
            const dtStartMatch = recurrencePattern.match(
              /DTSTART:(\d{8}T\d{6}Z)/
            );
            const originalTime = dtStartMatch
              ? dtStartMatch[1].substring(9)
              : "000000Z";

            // Adjust the dateToExclude to match the local timezone
            const year = dateToExclude.getFullYear();
            const month = String(dateToExclude.getUTCMonth() + 1).padStart(
              2,
              "0"
            );
            const day = String(dateToExclude.getDate()).padStart(2, "0");

            // Format the date in local timezone
            formattedDate = `${year}${month}${day}T${originalTime}`;
          }

          // Update the pattern
          let updatedPattern = recurrencePattern;
          if (updatedPattern.includes("EXDATE:")) {
            updatedPattern = updatedPattern.replace(
              /EXDATE:[^\n]*/,
              (match) => {
                return `${match},${formattedDate}`;
              }
            );
          } else {
            updatedPattern = `${updatedPattern}\nEXDATE:${formattedDate}`;
          }

          await axios.put(
            `${import.meta.env.VITE_API_BASE_URL}/events/${eventId}`,
            {
              recurrencePattern: updatedPattern,
            },
            {
              headers: {
                Authorization: `Bearer ${Cookies.get("token")}`,
                "Content-Type": "application/json",
              },
            }
          );

          setRefreshTrigger((prev) => prev + 1);
          return true;
        } catch (error) {
          showToast(
            "Error excluding occurrence from recurrence pattern:",
            "error"
          );
          return false;
        }
      } else {
        // Delete the entire event for non-recurring events or when deleting all occurrences
        await axios.delete(
          `${import.meta.env.VITE_API_BASE_URL}/events/${eventId}`,
          {
            headers: {
              Authorization: `Bearer ${Cookies.get("token")}`,
            },
          }
        );

        setRefreshTrigger((prev) => prev + 1);
        return true;
      }
    } catch (error) {
      showToast("Error deleting event:", "error");
      return false;
    }
  };

  const getCombinedEvents = () => {
    return [
      ...events,
      ...googleEvents,
      ...appointments,
      ...userEvents,
      ...(showProjects ? convertProjectsToEvents(projects) : []),
      ...(showMeetings ? convertMeetingsToEvents(meetings) : []),
    ].filter((event) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "event") return event.type === "event";
      if (activeFilter === "google") return event.type === "google";
      if (activeFilter === "appointment") return event.type === "appointment";
      if (activeFilter === "todo")
        return (
          event.status === "To Do" ||
          event.status === "Pending" ||
          event.status === "pending"
        );
      if (activeFilter === "inprogress") return event.status === "In Progress";
      if (activeFilter === "inreview")
        return (
          event.status === "InReview" ||
          event.status === "In Review" ||
          event.status === "On Review"
        );
      if (activeFilter === "done")
        return (
          event.status === "Done" ||
          event.status === "completed" ||
          event.status === "Completed"
        );
      return true;
    });
  };

  const getEventsForWeek = (weekStart: Date): CombinedGeneralEvent[] => {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    // Get combined events and process recurring events
    const allEvents = getCombinedEvents();

    return allEvents
      .filter((event) => {
        const start = event.eventStart ? new Date(event.eventStart) : null;
        const end = event.eventEnd ? new Date(event.eventEnd) : null;
        return (
          (start && start >= weekStart && start <= weekEnd) ||
          (end && end >= weekStart && end <= weekEnd) ||
          (start && start <= weekStart && end && end >= weekEnd) ||
          (start && !end && start >= weekStart && start <= weekEnd) ||
          (!start && end && end >= weekStart && end <= weekEnd)
        );
      })
      .sort((a, b) => {
        const aStart = a.eventStart
          ? new Date(a.eventStart)
          : new Date(a.eventEnd || Date.now());
        const bStart = b.eventStart
          ? new Date(b.eventStart)
          : new Date(b.eventEnd || Date.now());
        if (a.eventStart && a.eventEnd && (!b.eventStart || !b.eventEnd))
          return -1;
        if (b.eventStart && b.eventEnd && (!a.eventStart || !a.eventEnd))
          return 1;
        return aStart.getTime() - bStart.getTime();
      });
  };

  const handleEventAdded = useCallback(async () => {
    if (selectedAccount) {
      await listGoogleEvents();
    }
  }, [selectedAccount]);

  return {
    listGoogleEvents,
    handleDeleteAppointment,
    handleDeleteEvent,
    getCombinedEvents,
    getEventsForWeek,
    handleEventAdded,
    getExtendedDateRange,
  };
};
