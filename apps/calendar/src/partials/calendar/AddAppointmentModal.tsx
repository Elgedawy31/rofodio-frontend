import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { RRule } from "rrule";
import Cookies from "js-cookie";
import axios from "axios";
import "./dark-mode-overrides.css";

import FormInput from "@rofodio/ui/form-input-new";
import FormTextArea from "@rofodio/ui/form-text-area-new";
import { DatePickerComponent } from "./DatePickerComponent";
import { TimePickerField } from "./TimePickerField";
import EmailTagsInput from "../emails/EmailTagsInput";
import { sendGoogleEmail } from "@rofodio/utils/google-email-service";
import RecurringEventOptions from "./RecurringEventOptions";
import NewMembersDropdown from "@rofodio/ui/new-members-dropdown";
import { FetchedAppointment, FetchedEvent } from "@rofodio/types/calendar";
import { getAllJobTitles, getFilteredUsers } from "@rofodio/store/auth-slice";
import showToast from "@rofodio/utils/show-toast";
import { useSelector } from "react-redux";
import { RootState } from "../../store/Store";
import MeetingMembersDropdown from "@rofodio/ui/meeting-members-dropdown";

// Extend the User interface for internal use
interface InternalUser {
  _id: string;
  id?: string;
  name: {
    first: string;
    last: string;
  };
  email: string;
  avatar: string;
}

interface AppointmentPayload {
  host: string;
  title: string;
  description: string;
  startTime: string | null;
  endTime: string | null;
  attendees: string[];
  guestDetails: { name: string; email: string }[];
}

interface EventPayload {
  title: string;
  description: string;
  startTime: string | null;
  endTime: string | null;
  attendees: string[];
  externalAttendees: string[];
  isRecurring: boolean;
  recurrencePattern?: string;
}

// Interface for Google accounts - matching the one in googleEmailService.ts
interface GoogleAccount {
  email: string;
  name: string;
  token: string;
}

// Interface for DatePicker value

interface FormValues {
  title: string;
  description: string;
  startDate: Date | null;
  startTime: Date | null;
  endDate: Date | null;
  endTime: Date | null;
  attendees: string[];
  externalAttendees: string[];
}

interface ByDayItem {
  day: string;
  nth?: number;
}

interface AddAppointmentModalProps {
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  onAppointmentAdded?: (data: FetchedAppointment | FetchedEvent) => void;
  initialDate?: Date;
  initialTime?: Date;
}

function AddAppointmentModal({
  modalOpen,
  setModalOpen,
  onAppointmentAdded,
  initialDate,
  initialTime,
}: AddAppointmentModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formattedUsers, setFormattedUsers] = useState<InternalUser[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<GoogleAccount[]>([]);
  const [hasValidGoogleAccount, setHasValidGoogleAccount] = useState(false);
  const [selectedType, setSelectedType] = useState<
    "appointment" | "event" | "meeting"
  >("appointment");
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState<number>(RRule.WEEKLY); // Default to WEEKLY
  const [interval, setInterval] = useState(1);
  const [byDay, setByDay] = useState<ByDayItem[]>([]);
  const [untilDate, setUntilDate] = useState<Date | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const [endRecurrenceType, setEndRecurrenceType] = useState<string>("never");
  const [isPrivate, setIsPrivate] = useState(false);
  const [userOptions, setUserOptions] = useState<any[]>([]);

  const { user: signedUser } = useSelector((state: RootState) => state.auth);
  const users = useSelector((state: RootState) => state.auth.users);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      title: "",
      description: "",
      startDate: null,
      startTime: null,
      endDate: null,
      endTime: null,
      attendees: [],
      externalAttendees: [],
    },
    mode: "onChange",
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    setError(null);

    // Validate required fields
    if (!values.startDate || !values.startTime) {
      setError("Please select start date and time");
      setIsSubmitting(false);
      return;
    }

    // Only validate end time if not a meeting
    if (selectedType !== "meeting" && (!values.endDate || !values.endTime)) {
      setError("Please select end date and time");
      setIsSubmitting(false);
      return;
    }

    // Validate attendees for appointments only
    // if (selectedType === "appointment" && values.attendees.length === 0 && values.externalAttendees.length === 0) {
    //     setError("At least one attendee is required for appointments");
    //     setIsSubmitting(false);
    //     return;
    // }

    // Validate dates are not in the past
    const now = new Date();
    const startDateTime = new Date(
      values.startDate.getFullYear(),
      values.startDate.getMonth(),
      values.startDate.getDate(),
      values.startTime.getHours(),
      values.startTime.getMinutes()
    );
    if (startDateTime < now) {
      setError("Start date/time cannot be in the past");
      setIsSubmitting(false);
      return;
    }

    // Only validate end time if not a meeting and values exist
    if (selectedType !== "meeting" && values.endDate && values.endTime) {
      const endDateTime = new Date(
        values.endDate.getFullYear(),
        values.endDate.getMonth(),
        values.endDate.getDate(),
        values.endTime.getHours(),
        values.endTime.getMinutes()
      );

      if (endDateTime < now) {
        setError("End date/time cannot be in the past");
        setIsSubmitting(false);
        return;
      }

      if (endDateTime <= startDateTime) {
        setError("End date/time must be after start date/time");
        setIsSubmitting(false);
        return;
      }
    }

    // Validate private meeting has attendees
    if (
      selectedType === "meeting" &&
      isPrivate &&
      watch("attendees").length === 0
    ) {
      setError("Please select users to invite for private meeting");
      setIsSubmitting(false);
      return;
    }

    try {
      const token = Cookies.get("token");

      const startTime = startDateTime.toISOString();
      const endTime =
        selectedType !== "meeting" && values.endDate && values.endTime
          ? new Date(
            values.endDate.getFullYear(),
            values.endDate.getMonth(),
            values.endDate.getDate(),
            values.endTime.getHours(),
            values.endTime.getMinutes()
          ).toISOString()
          : null;

      let payload: any;
      let endpoint: string;

      if (selectedType === "appointment") {
        payload = {
          host: JSON.parse(localStorage.getItem("user") || "{}").id,
          title: values.title,
          description: values.description,
          startTime: startTime,
          endTime: endTime,
          attendees: values.attendees,
          guestDetails:
            hasValidGoogleAccount && values.externalAttendees.length > 0
              ? values.externalAttendees.map((email) => ({
                name: "External Attendee",
                email: email,
              }))
              : [],
        };
        endpoint = `${import.meta.env.VITE_API_BASE_URL}/appointments/indirect`;
      } else if (selectedType === "event") {
        payload = {
          title: values.title,
          description: values.description,
          startTime: startTime,
          endTime: endTime,
          attendees: values.attendees,
          externalAttendees: values.externalAttendees,
          isRecurring: isRecurring,
          ...(isRecurring && {
            recurrencePattern: generateRRule(
              values.startDate && values.startTime
                ? new Date(
                  values.startDate.getFullYear(),
                  values.startDate.getMonth(),
                  values.startDate.getDate(),
                  values.startTime.getHours(),
                  values.startTime.getMinutes()
                )
                : new Date()
            ),
          }),
        };
        endpoint = `${import.meta.env.VITE_API_BASE_URL}/events`;
      } else {
        // meeting
        payload = {
          name: values.title,
          isPrivate: isPrivate,
          isScheduled: true,
          startTime: startTime,
          invitedUsers: watch("attendees") || [],
        };
        endpoint = `${import.meta.env.VITE_API_BASE_URL}/meet`;
      }

      const response = await axios.post<{
        data: FetchedAppointment | FetchedEvent;
      }>(endpoint, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      // Only send emails for non-meeting types that have end times
      if (
        selectedType !== "meeting" &&
        hasValidGoogleAccount &&
        values.externalAttendees.length > 0 &&
        endTime
      ) {
        try {
          const account = accounts.find((acc) => acc.email === selectedAccount);
          if (!account?.token) {
            throw new Error("No valid token found for selected account");
          }

          // Create the ics format date
          const formatDate = (date: string) => {
            return date.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
          };

          // Create a unique identifier for the event
          const eventUid = `appointment-${Date.now()}@yourdomain.com`;

          // Create the ICS content
          const icsContent = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//Your Company//Your App//EN",
            "METHOD:REQUEST",
            "BEGIN:VEVENT",
            `UID:${eventUid}`,
            `DTSTAMP:${formatDate(new Date().toISOString())}`,
            `DTSTART:${formatDate(startTime)}`,
            `DTEND:${formatDate(endTime)}`,
            `SUMMARY:${values.title}`,
            `DESCRIPTION:${values.description || "No description provided"}`,
            "STATUS:CONFIRMED",
            `ORGANIZER;CN=${account.name}:mailto:${account.email}`,
            ...values.externalAttendees.map(
              (email) =>
                `ATTENDEE;ROLE=REQ-PARTICIPANT;PARTSTAT=NEEDS-ACTION;RSVP=TRUE:mailto:${email}`
            ),
            "END:VEVENT",
            "END:VCALENDAR",
          ].join("\r\n");

          await sendGoogleEmail({
            account,
            title: values.title,
            startTime: startTime,
            endTime: endTime,
            description: values.description,
            recipients: values.externalAttendees,
            icsContent: icsContent,
            emailType: "appointment",
          });
        } catch (emailError) {
          showToast("Error sending email invites", "error");
          // setError("Appointment created but failed to send email invites");
        }
      }

      if (onAppointmentAdded) {
        onAppointmentAdded(response.data.data);
      }

      setModalOpen(false);
      reset();
    } catch (err) {
      const error = err as Error | { response?: { data?: { error?: string } } };
      const errorMessage =
        "response" in error && error.response?.data?.error
          ? error.response.data.error
          : error instanceof Error
            ? error.message
            : `Failed to create ${selectedType}`;

      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (modalOpen && initialDate && initialTime) {
      setValue("startDate", initialDate);
      setValue("startTime", initialTime);

      const endTime = new Date(initialTime);
      // If start time is 11 PM or later, set end time to 11:59 PM
      if (initialTime.getHours() >= 23) {
        endTime.setHours(23, 59, 0, 0);
      } else {
        endTime.setHours(endTime.getHours() + 1);
      }
      setValue("endDate", initialDate);
      setValue("endTime", endTime);
    }

    const storedAccounts = JSON.parse(
      localStorage.getItem("googleAccounts") || "[]"
    ) as GoogleAccount[];
    setAccounts(storedAccounts);
    setHasValidGoogleAccount(storedAccounts.length > 0);
    if (storedAccounts.length > 0) {
      setSelectedAccount(storedAccounts[0].email);
    }

    // Get users from Redux state instead of fetching
    if (users) {
      const userOptions = users?.filter((u: any) => u.id !== signedUser?.id) || [];
      setUserOptions(userOptions);

      const formattedUsers = userOptions.map((user) => ({
        _id: user.id,
        name: {
          first: user.name?.first || "",
          last: user.name?.last || "",
        },
        email: user.email,
        avatar: user.avatar,
      }));

      setFormattedUsers(formattedUsers);
    }
  }, []);

  const generateRRule = (startDate: Date) => {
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
      options.bysetpos = byDay[0].nth;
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
              className="bg-white dark:bg-gray-800 rounded shadow-lg max-w-lg w-full"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">
                    Create{" "}
                    {selectedType.charAt(0).toUpperCase() +
                      selectedType.slice(1)}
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

              {/* Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="relative">
                <div className={`px-5 py-4 ${selectedType === "event" && "max-h-[calc(100vh-200px)] overflow-y-auto custom-scrollbar"}`}>
                  <div className="space-y-4">
                    {/* Type Selection Dropdown */}
                    <div className="mb-4">
                      <label
                        className="block text-sm font-medium mb-1"
                        htmlFor="type"
                      >
                        Type
                      </label>
                      <select
                        id="type"
                        className="form-select w-full"
                        value={selectedType}
                        onChange={(e) =>
                          setSelectedType(
                            e.target.value as "appointment" | "event"
                          )
                        }
                      >
                        <option
                          className="dark:bg-gray-800"
                          value="appointment"
                        >
                          Appointment
                        </option>
                        <option className="dark:bg-gray-800" value="event">
                          Event
                        </option>
                        <option className="dark:bg-gray-800" value="meeting">
                          Meeting
                        </option>
                      </select>
                    </div>
                    {/* Title */}
                    <FormInput
                      id="title"
                      label="Title"
                      type="text"
                      placeholder="Enter title"
                      {...register("title", { required: "Title is required" })}
                      error={errors.title?.message}
                    />

                    {/* google account */}
                    {accounts.length > 0 && (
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
                            <option
                              className="dark:bg-gray-800"
                              key={account.email}
                              value={account.email}
                            >
                              {account.email}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    {/* Description - only show for non-meetings */}
                    {selectedType !== "meeting" && (
                      <FormTextArea
                        id="description"
                        label="Description"
                        placeholder="Enter appointment description"
                        {...register("description")}
                        error={errors.description?.message}
                      />
                    )}

                    {/* Meeting Type - only show for meetings */}
                    {selectedType === "meeting" && (
                      <>
                        <div className="mb-4">
                          <label className="flex items-center space-x-2 cursor-pointer w-fit">
                            <input
                              type="checkbox"
                              checked={isPrivate}
                              onChange={(e) => {
                                setIsPrivate(e.target.checked);
                                if (!e.target.checked) {
                                  setValue("attendees", []);
                                }
                              }}
                              className="form-checkbox h-5 w-5 text-primary-600 cursor-pointer"
                            />
                            <span className="text-gray-700 dark:text-gray-300">
                              Make meeting private
                            </span>
                          </label>
                          <p className="text-sm text-gray-500 mt-1">
                            {isPrivate
                              ? "Only invited users can join this meeting"
                              : "Anyone with the link can join this meeting"}
                          </p>
                        </div>

                        {/* Invite employees (for private meetings) */}
                        {isPrivate && (
                          <div className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                              Invite Employees
                            </label>
                            <MeetingMembersDropdown
                              options={userOptions}
                              selectedMembers={watch("attendees") || []}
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
                              }}
                              onRemove={(index) => {
                                const currentAttendees = [
                                  ...watch("attendees"),
                                ];
                                currentAttendees.splice(index, 1);
                                setValue("attendees", currentAttendees);
                              }}
                              showFilter={false}
                            />
                          </div>
                        )}
                      </>
                    )}

                    {/* Start Date & Time */}
                    <div className="flex gap-4">
                      <DatePickerComponent
                        label="Start Date"
                        required={true}
                        value={watch("startDate")}
                        onChange={(date: Date | null) =>
                          setValue("startDate", date)
                        }
                      />
                      <TimePickerField
                        label="Start Time"
                        required={true}
                        value={watch("startTime")}
                        onChange={(date: Date | null) =>
                          setValue("startTime", date)
                        }
                      />
                    </div>
                    {(errors.startDate || errors.startTime) && (
                      <div className="text-xs mt-1 text-red-500">
                        Both date and time are required
                      </div>
                    )}

                    {/* End Date & Time */}
                    {selectedType !== "meeting" && (
                      <>
                        <div className="flex gap-4">
                          <DatePickerComponent
                            label="End Date"
                            required={true}
                            value={watch("endDate")}
                            onChange={(date: Date | null) =>
                              setValue("endDate", date)
                            }
                          />
                          <TimePickerField
                            label="End Time"
                            required={true}
                            value={watch("endTime")}
                            onChange={(date: Date | null) =>
                              setValue("endTime", date)
                            }
                          />
                        </div>
                        {(errors.endDate || errors.endTime) && (
                          <div className="text-xs mt-1 text-red-500">
                            Both date and time are required
                          </div>
                        )}
                      </>
                    )}

                    {/* Recurring Event Options (visible only for events, not for appointments) */}
                    {selectedType === "event" && (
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
                        setEndRecurrenceType={setEndRecurrenceType}
                        watch={watch}
                      />
                    )}

                    {/* Attendees */}
                    {selectedType !== "meeting" && (
                      <div>
                        <label className="block text-sm font-medium mb-1">
                          Members{" "}
                          {/* {selectedType === "appointment" && (
                                                    <span className="text-red-500">*</span>
                                                )} */}
                        </label>
                        <NewMembersDropdown
                          getAllJobTitles={getAllJobTitles}
                          showFilter={true}
                          options={formattedUsers.map((user) => ({
                            id: user._id,
                            name: {
                              first: user.name?.first || "",
                              last: user.name?.last || "",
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
                          }}
                          onRemove={(index) => {
                            const currentAttendees = [...watch("attendees")];
                            currentAttendees.splice(index, 1);
                            setValue("attendees", currentAttendees);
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
                    {accounts.length > 0 && (
                      <>
                        <EmailTagsInput
                          value={watch("externalAttendees")}
                          onChange={(newEmails) =>
                            setValue("externalAttendees", newEmails)
                          }
                          error={
                            error &&
                              !watch("attendees").length &&
                              !watch("externalAttendees").length
                              ? "At least one attendee or additional email is required"
                              : undefined
                          }
                        />
                      </>
                    )}
                    {/* Error Message */}
                    {error && (
                      <div className="text-red-500 text-sm bg-red-50 dark:bg-red-900/20 p-3 rounded">
                        {error}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer */}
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
                          <svg
                            className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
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
                          Creating Appointment...
                        </div>
                      ) : (
                        `Create ${selectedType.charAt(0).toUpperCase() +
                        selectedType.slice(1)
                        }`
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

export default AddAppointmentModal;
