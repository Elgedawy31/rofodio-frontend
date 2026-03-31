import React, { useEffect, useState } from "react";
import moment from "moment-timezone";
import Cookies from "js-cookie";
import * as Yup from "yup";
import axios from "axios";
import {
  getLocalTimeZone,
  now,
  parseAbsoluteToLocal,
  parseDate,
  CalendarDateTime,
} from "@internationalized/date";
import { RRule } from "rrule";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import showToast from "@rofodio/utils/show-toast";
import { DatePickerComponent } from "./DatePickerComponent";
import { TimePickerField } from "./TimePickerField";
import EmailTagsInput from "../emails/EmailTagsInput";
import FormTextArea from "@rofodio/ui/form-text-area-new";
import FormInput from "@rofodio/ui/form-input-new";
import RecurringEventOptions from "./RecurringEventOptions";
import NewMembersDropdown from "@rofodio/ui/new-members-dropdown";
import {
  Attendee,
  FetchedAppointment,
  FetchedEvent,
  CombinedGeneralEvent,
} from "@rofodio/types/calendar";
import { useSelector } from "react-redux";
import { RootState } from "../../store/Store";
import { getAllJobTitles, getFilteredUsers } from "@rofodio/store/auth-slice";

// Define the type for the scheduleData prop
type ScheduleData = (
  | FetchedAppointment
  | FetchedEvent
  | CombinedGeneralEvent
) & {
  bookingType?: string;
  timezone?: string;
  startTime?: string;
  endTime?: string;
  guestDetails?: Array<{
    email: string;
    name: string;
    _id: string;
    responses: any[];
  }>;
  isRecurringInstance?: boolean;
  originalStartDate?: string;
  originalEndDate?: string;
  originalTask?: any;
  eventStart?: string;
  specificDate?: string;
  externalAttendees?: string[];
  title?: string;
  description?: string;
  attendees?: Array<{
    _id?: string;
    id?: string;
    email: string;
    name?: string | { first?: string; last?: string };
  }>;
};

// Define the props for the EditScheduleModal component
interface EditScheduleModalProps {
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  scheduleData: ScheduleData | null;
  onScheduleUpdated: (data?: any) => void;
  type?: "appointment" | "event";
}

// Define the form values type
interface FormValues {
  title: string;
  description: string;
  startTime: Date | null;
  endTime: Date | null;
  attendees: string[];
  externalAttendees: string[];
}

// Define the type for the byDay state
interface ByDayItem {
  day: string;
  nth?: number;
}

function EditScheduleModal({
  modalOpen,
  setModalOpen,
  scheduleData,
  onScheduleUpdated,
  type = "appointment",
}: EditScheduleModalProps) {
  const [error, setError] = useState<string | null>(null);
  const [formattedUsers, setFormattedUsers] = useState<Attendee[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<
    Array<{ email: string; token: string; tokenExpiry: string }>
  >([]);
  const [hasValidGoogleAccount, setHasValidGoogleAccount] =
    useState<boolean>(false);
  const [convertedStartTime, setConvertedStartTime] = useState<Date | null>(
    null
  );
  const [convertedEndTime, setConvertedEndTime] = useState<Date | null>(null);
  const [isRecurring, setIsRecurring] = useState<boolean>(false);
  const [frequency, setFrequency] = useState<number>(RRule.WEEKLY);
  const [interval, setInterval] = useState<number>(1);
  const [byDay, setByDay] = useState<ByDayItem[]>([]);
  const [untilDate, setUntilDate] = useState<Date | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [endRecurrenceType, setEndRecurrenceType] = useState<
    "never" | "until" | "count"
  >("never");
  const [editMode, setEditMode] = useState<"all" | "occurrence" | "series">(
    "all"
  );

  const { user: signedUser } = useSelector((state: RootState) => state.auth);
  const users = useSelector((state: RootState) => state.auth.users);

  const isEvent = type === "event";
  const itemName = isEvent ? "Event" : "Appointment";

  const convertTimeToLocalTimezone = (
    date: string,
    time: string,
    sourceTimezone: string
  ): {
    date: Date;
    spansMultipleDays: boolean;
    affectedDates: string[];
  } => {
    try {
      // Handle case where date is an ISO string
      let dateStr = date;
      let timeStr = time;

      // If date contains 'T', it's an ISO string, so extract date and time parts
      if (date.includes("T")) {
        dateStr = date.split("T")[0];
        timeStr = time.split(".")[0]; // Remove milliseconds if present
      }

      // Create full ISO string
      const timeString = `${dateStr}T${timeStr}`;

      // Create moment object in source timezone
      const sourceDate = moment.tz(timeString, sourceTimezone);

      if (!sourceDate.isValid()) {
        console.warn("Invalid date detected:", { date, time, sourceTimezone });
        return {
          date: new Date(),
          spansMultipleDays: false,
          affectedDates: [dateStr],
        };
      }

      // Convert to local timezone
      const localDate = sourceDate.clone().tz(moment.tz.guess());

      return {
        date: localDate.toDate(),
        spansMultipleDays: !sourceDate
          .startOf("day")
          .isSame(localDate.startOf("day")),
        affectedDates: [localDate.format("YYYY-MM-DD")],
      };
    } catch (error) {
      showToast("Error converting timezone", "error");
      return {
        date: new Date(date),
        spansMultipleDays: false,
        affectedDates: [date.split("T")[0]],
      };
    }
  };

  useEffect(() => {
    if (scheduleData && type === "appointment" && scheduleData.timezone) {
      // Convert start time
      if (scheduleData.startTime) {
        const startConversion = convertTimeToLocalTimezone(
          scheduleData.startTime,
          scheduleData.startTime.split("T")[1].split(".")[0],
          scheduleData.timezone
        );
        setConvertedStartTime(startConversion.date);
      }

      // Convert end time
      if (scheduleData.endTime) {
        const endConversion = convertTimeToLocalTimezone(
          scheduleData.endTime,
          scheduleData.endTime.split("T")[1].split(".")[0],
          scheduleData.timezone
        );
        setConvertedEndTime(endConversion.date);
      }
    }
  }, [scheduleData, type]);

  useEffect(() => {
    const storedAccounts = JSON.parse(
      localStorage.getItem("googleAccounts") || "[]"
    );
    setAccounts(storedAccounts);
    setHasValidGoogleAccount(storedAccounts.length > 0);
    if (storedAccounts.length > 0) {
      setSelectedAccount(storedAccounts[0].email);
    }

    if(users){

      const userOptions = users?.filter((u: any) => u.id !== signedUser?.id) || [];
       const formattedUsers = userOptions.map((user: any) => ({
          _id: user.id,
          name: {
            first: typeof user.name === "object" ? user.name?.first || "" : "",
            last: typeof user.name === "object" ? user.name?.last || "" : "",
          },
          email: user.email,
          avatar: user.avatar,
        }));
        setFormattedUsers(formattedUsers);
    }
  }, []);

  useEffect(() => {
    if (scheduleData && isEvent && scheduleData.recurrencePattern) {
      setIsRecurring(true);

      try {
        // Parse the recurrence pattern
        const lines = scheduleData.recurrencePattern.split("\n");
        let rruleStr: string | null = null;

        for (const line of lines) {
          if (line.startsWith("RRULE:")) {
            rruleStr = line.substring(6);
            break;
          }
        }

        if (rruleStr) {
          // Extract frequency
          const freqMatch = rruleStr.match(/FREQ=(\w+)/);
          if (freqMatch) {
            const freq = freqMatch[1];
            switch (freq) {
              case "YEARLY":
                setFrequency(RRule.YEARLY);
                break;
              case "MONTHLY":
                setFrequency(RRule.MONTHLY);
                break;
              case "WEEKLY":
                setFrequency(RRule.WEEKLY);
                break;
              case "DAILY":
                setFrequency(RRule.DAILY);
                break;
              case "HOURLY":
                setFrequency(RRule.HOURLY);
                break;
            }
          }

          // Extract interval
          const intervalMatch = rruleStr.match(/INTERVAL=(\d+)/);
          if (intervalMatch) {
            setInterval(parseInt(intervalMatch[1]));
          }

          // Extract byDay for weekly recurrence
          const byDayMatch = rruleStr.match(/BYDAY=([^;]+)/);
          const bysetposMatch = rruleStr.match(/BYSETPOS=(-?\d+)/);
          if (byDayMatch) {
            const days = byDayMatch[1].split(",");
            if (bysetposMatch) {
              const nth = parseInt(bysetposMatch[1], 10);
              setByDay(days.map((day) => ({ day, nth })));
            } else {
              setByDay(days.map((day) => ({ day })));
            }
          }

          // Extract count or until
          const countMatch = rruleStr.match(/COUNT=(\d+)/);
          const untilMatch = rruleStr.match(/UNTIL=(\d+T\d+Z)/);

          if (countMatch) {
            setEndRecurrenceType("count");
            setCount(parseInt(countMatch[1]));
          } else if (untilMatch) {
            setEndRecurrenceType("until");
            // Parse UNTIL date format YYYYMMDDTHHMMSSZ
            const untilStr = untilMatch[1];
            const year = parseInt(untilStr.substr(0, 4));
            const month = parseInt(untilStr.substr(4, 2)) - 1; // Month is 0-based in JS
            const day = parseInt(untilStr.substr(6, 2));
            const hour = parseInt(untilStr.substr(9, 2));
            const minute = parseInt(untilStr.substr(11, 2));
            const second = parseInt(untilStr.substr(13, 2));

            const untilDateObj = new Date(
              Date.UTC(year, month, day, hour, minute, second)
            );
            setUntilDate(untilDateObj);
          } else {
            setEndRecurrenceType("never");
          }
        }
      } catch (error) {
        showToast("Error parsing recurrence rule", "error");
      }
    } else {
      setIsRecurring(false);
    }
  }, [scheduleData, isEvent]);

  useEffect(() => {
    if (scheduleData) {
      // Set edit mode - default to "occurrence" for recurring instances
      if (scheduleData.isRecurringInstance) {
        setEditMode("occurrence");
      } else {
        setEditMode("all");
      }
    }
  }, [scheduleData]);

  useEffect(() => {
    if (modalOpen === false) {
      setByDay([]);
      setError(null);
    }
  }, [modalOpen]);

  const generateRRule = (startDate: Date): string => {
    const options: any = {
      freq: frequency,
      interval: interval,
      dtstart: startDate,
    };

    // Add byweekday if applicable
    if (frequency === RRule.WEEKLY && byDay.length > 0) {
      options.byweekday = byDay.map((d) => {
        switch (d.day) {
          case "MO":
            return RRule.MO;
          case "TU":
            return RRule.TU;
          case "WE":
            return RRule.WE;
          case "TH":
            return RRule.TH;
          case "FR":
            return RRule.FR;
          case "SA":
            return RRule.SA;
          case "SU":
            return RRule.SU;
          default:
            return RRule.MO;
        }
      });
    }

    // Add bymonthday or bysetpos+byweekday for monthly recurrence
    if (frequency === RRule.MONTHLY && byDay.length > 0 && byDay[0].nth) {
      // options.bysetpos = byDay[0].nth;
      const bysetpos = parseInt(String(byDay[0].nth), 10);
      if (bysetpos < -366 || bysetpos > 366 || bysetpos === 0) {
        throw new Error(
          "BYSETPOS must be between 1 and 366, or between -366 and -1"
        );
      }

      options.bysetpos = bysetpos;
      options.byweekday = (() => {
        switch (byDay[0].day) {
          case "MO":
            return RRule.MO;
          case "TU":
            return RRule.TU;
          case "WE":
            return RRule.WE;
          case "TH":
            return RRule.TH;
          case "FR":
            return RRule.FR;
          case "SA":
            return RRule.SA;
          case "SU":
            return RRule.SU;
          default:
            return RRule.MO;
        }
      })();
    }

    // Add end conditions
    if (endRecurrenceType === "until" && untilDate) {
      options.until = untilDate;
    } else if (endRecurrenceType === "count" && count) {
      options.count = count;
    }

    const rule = new RRule(options);
    return rule.toString();
  };

  const parseDateSafely = (dateString: string | undefined | null): any => {
    if (!dateString) return null;
    try {
      // First, try parsing as an ISO string
      return parseAbsoluteToLocal(dateString);
    } catch (error) {
      showToast("Error parsing date", "error");
      try {
        // If that fails, try parsing as a regular date string
        return parseDate(dateString) as unknown as CalendarDateTime;
      } catch (innerError) {
        showToast("Error parsing date", "error");
        return now(getLocalTimeZone()); // Return current date as fallback
      }
    }
  };

  const validationSchema = Yup.object({
    title: Yup.string().required("Title is required"),
    description: Yup.string(),
    startTime: Yup.mixed()
      .required("Start time is required")
      .test("is-date", "Invalid date", function (value) {
        return value !== null && value !== undefined;
      })
      .test("has-date-time", "Both date and time are required", function (value) {
        return startDate !== null && startTime !== null;
      }),
    endTime: Yup.mixed()
      .required("End time is required")
      .test("is-date", "Invalid date", function (value) {
        return value !== null && value !== undefined;
      })
      .test("has-date-time", "Both date and time are required", function (value) {
        return endDate !== null && endTime !== null;
      })
      .test(
        "is-after-start",
        "End time must be after start time",
        function (value) {
          if (!startDate || !startTime || !endDate || !endTime) return true;

          const startDateTime = new Date(
            startDate.getFullYear(),
            startDate.getMonth(),
            startDate.getDate(),
            startTime.getHours(),
            startTime.getMinutes()
          );
          const endDateTime = new Date(
            endDate.getFullYear(),
            endDate.getMonth(),
            endDate.getDate(),
            endTime.getHours(),
            endTime.getMinutes()
          );
          return endDateTime > startDateTime;
        }
      ),
    attendees: Yup.array(),
    externalAttendees: Yup.array().of(Yup.string().email("Invalid email")),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch,
    reset,
    trigger,
  } = useForm<FormValues>({
    resolver: yupResolver(validationSchema as any),
    defaultValues: {
      title: scheduleData?.title || "",
      description: scheduleData?.description || "",
      startTime:
        type === "appointment" && scheduleData?.timezone
          ? parseDateSafely(convertedStartTime?.toISOString())
          : parseDateSafely(scheduleData?.startTime),
      endTime:
        type === "appointment" && scheduleData?.timezone
          ? parseDateSafely(convertedEndTime?.toISOString())
          : parseDateSafely(scheduleData?.endTime),
      attendees:
        scheduleData?.attendees?.map(
          (attendee: any) => attendee._id || attendee.id
        ) || [],
      externalAttendees:
        type === "appointment" && scheduleData?.guestDetails
          ? scheduleData.guestDetails.map((guest) => guest.email)
          : (scheduleData?.externalAttendees as string[]) || [],
    },
  });

  useEffect(() => {
    if (scheduleData) {
      // Set form values depending on whether we're editing an occurrence or the series
      let startTimeValue, endTimeValue;

      if (scheduleData.isRecurringInstance && editMode === "series") {
        // Use original dates for series editing
        startTimeValue = parseDateSafely(scheduleData.originalStartDate);
        endTimeValue = parseDateSafely(scheduleData.originalEndDate);
      } else {
        // Use the provided dates (which may be for a specific occurrence)
        startTimeValue =
          type === "appointment" && scheduleData.timezone
            ? parseDateSafely(convertedStartTime?.toISOString())
            : parseDateSafely(scheduleData.startTime);

        endTimeValue =
          type === "appointment" && scheduleData.timezone
            ? parseDateSafely(convertedEndTime?.toISOString())
            : parseDateSafely(scheduleData.endTime);
      }

      // Set separate date/time states for pickers
      if (startTimeValue) {
        const date = startTimeValue.toDate(getLocalTimeZone());
        setStartDate(new Date(date.getFullYear(), date.getMonth(), date.getDate()));
        setStartTime(new Date(0, 0, 0, date.getHours(), date.getMinutes()));
      }
      if (endTimeValue) {
        const date = endTimeValue.toDate(getLocalTimeZone());
        setEndDate(new Date(date.getFullYear(), date.getMonth(), date.getDate()));
        setEndTime(new Date(0, 0, 0, date.getHours(), date.getMinutes()));
      }

      reset({
        title: scheduleData.title || "",
        description: scheduleData.description || "",
        startTime: startTimeValue,
        endTime: endTimeValue,
        attendees:
          scheduleData.attendees?.map(
            (attendee: any) => attendee._id || attendee.id
          ) || [],
        externalAttendees:
          type === "appointment" && scheduleData.guestDetails
            ? scheduleData.guestDetails.map((guest) => guest.email)
            : (scheduleData.externalAttendees as string[]) || [],
      });
    }
  }, [
    scheduleData,
    convertedStartTime,
    convertedEndTime,
    type,
    reset,
    editMode,
  ]);

  const onSubmit = async (values: any) => {
    try {
      const token = Cookies.get("token");
      const updateData: Record<string, any> = {};

      // Compare and include only changed fields
      if (values.title !== scheduleData?.title) {
        updateData.title = values.title;
      }

      if (values.description !== scheduleData?.description) {
        updateData.description = values.description;
      }

      // Handle dates conversion
      let newStartTime, newEndTime;
      if (
        type === "appointment" &&
        scheduleData?.timezone &&
        scheduleData.timezone !== "UTC"
      ) {
        const startDate = values.startTime?.toDate(getLocalTimeZone());
        const endDate = values.endTime?.toDate(getLocalTimeZone());
        newStartTime = moment(startDate).format("YYYY-MM-DDTHH:mm:ss.SSS[Z]");
        newEndTime = moment(endDate).format("YYYY-MM-DDTHH:mm:ss.SSS[Z]");
      } else {
        newStartTime = values.startTime
          ?.toDate(getLocalTimeZone())
          .toISOString();
        newEndTime = values.endTime?.toDate(getLocalTimeZone()).toISOString();
      }

      updateData.startTime = newStartTime;
      updateData.endTime = newEndTime;

      // Handle recurring event pattern for events
      if (isEvent && isRecurring) {
        const newRecurrencePattern = generateRRule(
          values.startTime?.toDate(getLocalTimeZone()) as Date
        );

        // Only include the recurrence pattern if it has changed
        if (newRecurrencePattern !== scheduleData?.recurrencePattern) {
          updateData.recurrencePattern = newRecurrencePattern;
        }

        if (editMode === "occurrence" && scheduleData?.isRecurringInstance) {
          // For single occurrence edit
          // If we have a specific date to modify
          if (
            scheduleData.specificDate ||
            scheduleData.eventStart ||
            scheduleData.originalTask?.specificDate
          ) {
            // Get the recurrence pattern from the event
            const recurrencePattern =
              scheduleData.recurrencePattern ||
              scheduleData.originalTask?.recurrencePattern;

            if (!recurrencePattern) {
              throw new Error("No recurrence pattern found in event");
            }

            // Get the date of the occurrence we're modifying
            const occurrenceDate = new Date(
              scheduleData.specificDate ||
              scheduleData.eventStart ||
              scheduleData.originalTask?.specificDate ||
              scheduleData.startTime
            );

            // Format the date in the correct format (YYYYMMDDTHHMMSSZ)
            // Extract the original time from DTSTART to maintain consistency
            const dtStartMatch = recurrencePattern.match(
              /DTSTART:(\d{8}T\d{6}Z)/
            );
            const originalTime = dtStartMatch
              ? dtStartMatch[1].substring(9)
              : "000000Z";

            // Format the date using the occurrence date's year, month, and day
            const year = occurrenceDate.getFullYear();
            const month = String(occurrenceDate.getMonth() + 1).padStart(
              2,
              "0"
            );
            const day = String(occurrenceDate.getDate()).padStart(2, "0");

            const formattedDate = `${year}${month}${day}T${originalTime}`;

            // First, add the occurrence to EXDATE
            let updatedPattern = recurrencePattern;
            if (updatedPattern.includes("EXDATE:")) {
              updatedPattern = updatedPattern.replace(
                /EXDATE:[^\n]*/,
                (match: string) => `${match},${formattedDate}`
              );
            } else {
              updatedPattern = `${updatedPattern}\nEXDATE:${formattedDate}`;
            }

            // Then, create a separate event for this exception
            updateData.recurrencePattern = updatedPattern;
            updateData.editMode = "occurrence";
            updateData.exceptionDate = formattedDate;

            // Create a new single instance event for this exception
            try {
              const exceptionData = {
                title: values.title,
                description: values.description,
                startTime: newStartTime,
                endTime: newEndTime,
                attendees: values.attendees,
                externalAttendees: values.externalAttendees,
                isRecurringException: true,
                parentEventId:
                  scheduleData.originalTask?.id || scheduleData._id,
                exceptionDate: formattedDate,
              };

              // First update the recurring series to exclude this date
              await axios.put(
                `${import.meta.env.VITE_API_BASE_URL}/events/${scheduleData.originalTask?.id || scheduleData._id
                }`,
                { recurrencePattern: updatedPattern },
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                  },
                }
              );

              // Then create a single event for this exception
              await axios.post(
                `${import.meta.env.VITE_API_BASE_URL}/events`,
                exceptionData,
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                  },
                }
              );

              if (onScheduleUpdated) {
                onScheduleUpdated();
              }

              setModalOpen(false);
              return;
            } catch (error) {
              showToast("Error editing occurrence", "error");
              throw error;
            }
          }
          // For entire series update - inside the else block
        } else {
          // For entire series update
          updateData.isRecurring = true;

          // Calculate duration from form values
          const formDateTime = values.startTime?.toDate(getLocalTimeZone());

          // Use the form's date/time directly for the update
          updateData.startTime = formDateTime?.toISOString();

          // Calculate duration from form values
          const formEndDateTime = values.endTime?.toDate(getLocalTimeZone());
          const durationMs =
            formEndDateTime && formDateTime
              ? formEndDateTime.getTime() - formDateTime.getTime()
              : 0;

          // Apply same duration to get end time
          const combinedEndDateTime = formDateTime
            ? new Date(formDateTime.getTime() + durationMs)
            : new Date();

          updateData.endTime = combinedEndDateTime.toISOString();

          // Generate recurrence rule with the new date/time
          updateData.recurrencePattern = generateRRule(formDateTime as Date);
          updateData.editMode = "series";
        }
      } else if (isEvent) {
        // Non-recurring event
        updateData.isRecurring = false;
        updateData.recurrencePattern = null;
      }

      // Handle attendees
      if (
        JSON.stringify(values.attendees.sort()) !==
        JSON.stringify(
          (scheduleData?.attendees || []).map((a: any) => a._id || a.id).sort()
        )
      ) {
        updateData.attendees = values.attendees;
      }

      // Handle external attendees
      if (
        !scheduleData?.bookingType &&
        JSON.stringify(values.externalAttendees.sort()) !==
        JSON.stringify(
          (type === "appointment" && scheduleData?.guestDetails
            ? scheduleData.guestDetails.map((guest) => guest.email)
            : scheduleData?.externalAttendees || []
          ).sort()
        )
      ) {
        if (type === "appointment") {
          // @ts-expect-error ignore for now
          updateData.guestDetails = values.externalAttendees.map((email) => ({
            name: "External Attendee",
            email: email,
          }));
        } else {
          updateData.externalAttendees = values.externalAttendees;
        }
      }

      const endpoint = isEvent ? "events" : "appointments";

      // Make the API call
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/${endpoint}/${scheduleData?._id
        }`,
        updateData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (onScheduleUpdated) {
        onScheduleUpdated(response.data);
      }
      setModalOpen(false);
    } catch (err: any) {
      setError(
        err.response?.data?.error ||
        err.message ||
        `Failed to update ${itemName.toLowerCase()}`
      );
    }
  };

  return (
    <>
      {modalOpen && (
        <>
          <div
            className="fixed inset-0 bg-slate-900 bg-opacity-30 z-50 transition-opacity"
            aria-hidden="true"
            onClick={() => setModalOpen(false)}
          ></div>
          <div
            className="fixed inset-0 z-50 overflow-hidden flex items-center my-4 justify-center px-4 sm:px-6"
            onClick={() => setModalOpen(false)}
          >
            <div
              className="bg-white dark:bg-gray-800 rounded shadow-lg overflow-auto max-w-lg w-full max-h-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">
                    Edit {itemName}
                  </div>
                  <button
                    className="text-slate-400 hover:text-slate-500"
                    onClick={() => setModalOpen(false)}
                  >
                    <div className="sr-only">Close</div>
                    <svg className="w-4 h-4 fill-current">
                      <path d="M7.95 6.536l4.242-4.243a1 1 0 111.415 1.414L9.364 7.95l4.243 4.242a1 1 0 11-1.415 1.415L7.95 9.364l-4.243 4.243a1 1 0 01-1.414-1.415L6.536 7.95 2.293 3.707a1 1 0 011.414-1.414L7.95 6.536z" />
                    </svg>
                  </button>
                </div>
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="overflow-y-auto custom-scrollbar"
                style={{ maxHeight: "calc(100vh - 300px)" }}
              >
                <div className="px-5 py-4">
                  <div className="space-y-4">
                    <FormInput
                      id="title"
                      label={`${itemName} Title`}
                      type="text"
                      placeholder={`Enter ${itemName.toLowerCase()} title`}
                      {...register("title")}
                      error={errors.title?.message}
                      defaultValue={watch("title")}
                    />

                    {hasValidGoogleAccount && (
                      <div>
                        <label
                          className="block text-sm font-medium mb-1"
                          htmlFor="account"
                        >
                          Send From Account
                        </label>
                        <select
                          id="account"
                          className="form-select w-full"
                          value={selectedAccount || ""}
                          onChange={(e) => setSelectedAccount(e.target.value)}
                          disabled={!accounts.length}
                        >
                          {accounts.map((account) => (
                            <option className='dark:bg-gray-800' key={account.email} value={account.email}>
                              {account.email}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <FormTextArea
                      id="description"
                      label="Description"
                      placeholder="Enter appointment description"
                      {...register("description")}
                      error={errors.description?.message}
                      defaultValue={watch("description")}
                    />

                    <div className="flex gap-4">
                      <DatePickerComponent
                        label="Start Date"
                        required={true}
                        value={startDate}
                        onChange={(date: Date | null) => {
                          setStartDate(date);
                          if (date && startTime) {
                            const combined = new Date(
                              date.getFullYear(),
                              date.getMonth(),
                              date.getDate(),
                              startTime.getHours(),
                              startTime.getMinutes()
                            );
                            setValue("startTime", parseDateSafely(combined.toISOString()));
                          }
                          trigger("startTime");
                        }}
                      />
                      <TimePickerField
                        label="Start Time"
                        required={true}
                        value={startTime}
                        onChange={(time: Date | null) => {
                          setStartTime(time);
                          if (startDate && time) {
                            const combined = new Date(
                              startDate.getFullYear(),
                              startDate.getMonth(),
                              startDate.getDate(),
                              time.getHours(),
                              time.getMinutes()
                            );
                            setValue("startTime", parseDateSafely(combined.toISOString()));
                          }
                          trigger("startTime");
                        }}
                      />
                    </div>
                    {errors.startTime && (
                      <div className="text-xs mt-1 text-red-500">
                        Start time is required
                      </div>
                    )}

                    <div className="flex gap-4">
                      <DatePickerComponent
                        label="End Date"
                        required={true}
                        value={endDate}
                        onChange={(date: Date | null) => {
                          setEndDate(date);
                          if (date && endTime) {
                            const combined = new Date(
                              date.getFullYear(),
                              date.getMonth(),
                              date.getDate(),
                              endTime.getHours(),
                              endTime.getMinutes()
                            );
                            setValue("endTime", parseDateSafely(combined.toISOString()));
                          }
                          trigger("endTime");
                        }}
                      />
                      <TimePickerField
                        label="End Time"
                        required={true}
                        value={endTime}
                        onChange={(time: Date | null) => {
                          setEndTime(time);
                          if (endDate && time) {
                            const combined = new Date(
                              endDate.getFullYear(),
                              endDate.getMonth(),
                              endDate.getDate(),
                              time.getHours(),
                              time.getMinutes()
                            );
                            setValue("endTime", parseDateSafely(combined.toISOString()));
                          }
                          trigger("endTime");
                        }}
                      />
                    </div>
                    {errors.endTime && (
                      <div className="text-xs mt-1 text-red-500">
                        End time is required
                      </div>
                    )}

                    {/* Recurring Event Options (visible only for events, not for appointments) */}
                    {isEvent && editMode != "occurrence" && (
                      <RecurringEventOptions
                        isRecurring={isRecurring}
                        setIsRecurring={setIsRecurring}
                        frequency={frequency}
                        setFrequency={setFrequency}
                        interval={interval}
                        setInterval={setInterval}
                        byDay={byDay}
                        setByDay={setByDay}
                        untilDate={untilDate}
                        setUntilDate={setUntilDate}
                        count={count}
                        setCount={setCount}
                        endRecurrenceType={endRecurrenceType}
                        setEndRecurrenceType={(value: string) =>
                          setEndRecurrenceType(
                            value as "never" | "until" | "count"
                          )
                        }
                        watch={watch}
                      />
                    )}

                    {!scheduleData?.bookingType && (
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Attendees{" "}
                        </label>
                        <NewMembersDropdown
                          getAllJobTitles={getAllJobTitles}
                          showFilter={true}
                          options={formattedUsers.map((user) => ({
                            id: user._id,
                            name: {
                              first:
                                typeof user.name === "object"
                                  ? user.name?.first || ""
                                  : "",
                              last:
                                typeof user.name === "object"
                                  ? user.name?.last || ""
                                  : "",
                            },
                            avatar: user.avatar,
                            email: user.email,
                          }))}
                          selectedMembers={watch("attendees")}
                          onSelect={(option) => {
                            const currentAttendees = watch("attendees");
                            if (currentAttendees.includes(option.id)) {
                              setValue(
                                "attendees",
                                currentAttendees.filter(
                                  (id) => id !== option.id
                                )
                              );
                            } else {
                              setValue("attendees", [
                                ...currentAttendees,
                                option.id,
                              ]);
                            }
                            trigger("attendees");
                          }}
                          onRemove={(index) => {
                            const currentAttendees = [...watch("attendees")];
                            currentAttendees.splice(index, 1);
                            setValue("attendees", currentAttendees);
                            trigger("attendees");
                          }}
                          getFilteredUsers={getFilteredUsers}
                        />
                        {errors.attendees && (
                          <div className="text-xs mt-1 text-red-500">
                            {errors.attendees.message}
                          </div>
                        )}
                      </div>
                    )}

                    {!scheduleData?.bookingType && hasValidGoogleAccount && (
                      <EmailTagsInput
                        value={watch("externalAttendees")}
                        onChange={(newEmails) => {
                          setValue("externalAttendees", newEmails);
                          trigger("externalAttendees");
                        }}
                        error={errors.externalAttendees?.message}
                      />
                    )}

                    {error && (
                      <div className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 p-3 rounded">
                        {error}
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-700">
                  <div className="flex flex-wrap justify-end space-x-2">
                    <button
                      type="button"
                      className="btn border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300"
                      onClick={() => setModalOpen(false)}
                      disabled={isSubmitting}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn bg-indigo-500 hover:bg-indigo-600 text-white"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <div className="flex items-center">
                          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white">
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            ></circle>
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                          </svg>
                          Updating {itemName}...
                        </div>
                      ) : (
                        `Update ${itemName}`
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </>
  );
}

export default EditScheduleModal;
