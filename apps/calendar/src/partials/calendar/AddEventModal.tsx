import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";

import { sendGoogleEmail } from "@rofodio/utils/google-email-service";
import FormInput from "@rofodio/ui/form-input-new";
import FormTextArea from "@rofodio/ui/form-text-area-new";
import DatePickerField from "@rofodio/ui/date-picker-field";
import NewMembersDropdown from "@rofodio/ui/new-members-dropdown";
import { getAllJobTitles } from "@rofodio/store/auth-slice";
import showToast from "@rofodio/utils/show-toast";
import { useSelector } from "react-redux";
import { RootState } from "../../store/Store";
// import { FetchedEvent } from "../../lib/Calendar";

// Interface for Google accounts - must match the one in googleEmailService.ts
interface GoogleAccount {
  email: string;
  name: string;
  token: string;
  tokenExpiry?: string;
}

// Interface for formatted users - matches User type from auth-slice
interface FormattedUser {
  _id?: string;
  id: string;
  name?: {
    first?: string;
    last?: string;
  };
  email: string;
  avatar?: string;
}

// Interface for form values
interface FormValues {
  title: string;
  description: string;
  startDate: Date | null;
  endDate: Date | null;
  isAllDay: boolean;
  attendees: string[];
}

// Interface for component props
interface AddEventModalProps {
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  onEventAdded?: (event: {
    id: string;
    summary: string;
    start: { dateTime: string };
    end: { dateTime: string };
  }) => void;
}

function AddEventModal({
  modalOpen,
  setModalOpen,
  onEventAdded,
}: AddEventModalProps) {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [formattedUsers, setFormattedUsers] = useState<FormattedUser[]>([]);
  const [accounts, setAccounts] = useState<GoogleAccount[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);

  const users = useSelector((state: RootState) => state.auth.users);
  const { user: signedUser } = useSelector((state: RootState) => state.auth);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    watch,
    reset,
  } = useForm<FormValues>({
    defaultValues: {
      title: "",
      description: "",
      startDate: null,
      endDate: null,
      isAllDay: false,
      attendees: [],
    },
  });

  useEffect(() => {
    const storedAccounts = JSON.parse(
      localStorage.getItem("googleAccounts") || "[]"
    ) as GoogleAccount[];
    setAccounts(storedAccounts);
    if (storedAccounts.length > 0) {
      setSelectedAccount(storedAccounts[0].email);
    }

    // Get users from Redux state instead of fetching
    if (users) {
       const userOptions = users?.filter((u: any) => u.id !== signedUser?.id) || [];
      const formattedUsers = userOptions.map((user) => ({
        _id: user.id,
        id: user.id,
        name: user.name ? {
          first: user.name.first || "",
          last: user.name.last || "",
        } : undefined,
        email: user.email,
        avatar: user.avatar,
      }));
      setFormattedUsers(formattedUsers);
    }
  }, []);

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const account = accounts.find((acc) => acc.email === selectedAccount);
      if (!account?.token) {
        throw new Error("No valid token found for selected account");
      }

      // Format dates according to Google Calendar API requirements
      if (!values.startDate || !values.endDate) {
        throw new Error("Start and end dates are required");
      }

      const startDateTime = new Date(values.startDate);
      const endDateTime = new Date(values.endDate);

      const event: {
        summary: string;
        description: string;
        start: {
          dateTime: string;
          timeZone: string;
        };
        end: {
          dateTime: string;
          timeZone: string;
        };
        attendees: {
          email: string;
          responseStatus: string;
          additionalGuests: number;
          optional: boolean;
        }[];
        sendNotifications: boolean;
        sendUpdates: string;
        guestsCanModify: boolean;
        guestsCanInviteOthers: boolean;
        guestsCanSeeOtherGuests: boolean;
        reminders: {
          useDefault: boolean;
        };
      } = {
        summary: values.title,
        description: values.description,
        start: {
          dateTime: startDateTime.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        end: {
          dateTime: endDateTime.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        },
        attendees: values.attendees.map((attendeeId) => {
          const user = formattedUsers.find((user) => user._id === attendeeId);
          if (!user) {
            throw new Error(`User with ID ${attendeeId} not found`);
          }
          return {
            email: user.email,
            responseStatus: "needsAction",
            // Add explicit notification settings for each attendee
            additionalGuests: 0,
            optional: false,
          };
        }),
        // Set notification settings
        sendNotifications: true,
        sendUpdates: "all",
        guestsCanModify: false,
        guestsCanInviteOthers: false,
        guestsCanSeeOtherGuests: true,
        reminders: {
          useDefault: true, // Use default reminders instead of custom ones
        },
      };

      const response = await axios.post(
        "https://www.googleapis.com/calendar/v3/calendars/primary/events",
        event,
        {
          headers: {
            Authorization: `Bearer ${account.token}`,
            "Content-Type": "application/json",
          },
          params: {
            sendNotifications: true,
            sendUpdates: "all",
            conferenceDataVersion: 1,
          },
        }
      );

      if (values.attendees.length > 0) {
        try {
          const selectedGoogleAccount = accounts.find(
            (acc) => acc.email === selectedAccount
          );
          if (!selectedGoogleAccount) {
            throw new Error("No account selected");
          }

          // Ensure the account has a name property
          const account: GoogleAccount = {
            email: selectedGoogleAccount.email,
            name: selectedGoogleAccount.name || selectedGoogleAccount.email,
            token: selectedGoogleAccount.token,
          };

          const attendeeEmails = values.attendees.map((attendeeId) => {
            const user = formattedUsers.find((user) => user._id === attendeeId);
            return user?.email || "";
          });

          await sendGoogleEmail({
            account,
            title: values.title,
            startTime: startDateTime.toISOString(),
            endTime: endDateTime.toISOString(),
            description: values.description,
            recipients: attendeeEmails,
            emailType: "event",
          });
        } catch (emailError) {
          showToast("Error sending email notifications", "error");
          // Don't fail the whole operation if email sending fails
          setError("Event created but failed to send email notifications");
        }
      }

      // Call the callback to refresh calendar
      if (onEventAdded) {
        onEventAdded(response.data);
      }

      // Close modal and reset form on success
      setModalOpen(false);
      reset();
    } catch (err: any) {
      setError(
        err.response?.data?.error?.message ||
        err.message ||
        "Failed to create event"
      );
    } finally {
      setIsSubmitting(false);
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
              {/* Header */}
              <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-700">
                <div className="flex justify-between items-center">
                  <div className="font-semibold text-slate-800 dark:text-slate-100">
                    Add to Google Calendar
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
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="overflow-y-auto custom-scrollbar"
                style={{ maxHeight: "calc(100vh - 300px)" }}
              >
                <div className="px-5 py-4">
                  <div className="space-y-4">
                    {/* Title */}
                    <FormInput
                      id="title"
                      label="Title"
                      {...register("title", { required: "Title is required" })}
                      error={errors.title?.message}
                    />

                    {/* Account Selector */}
                    <div>
                      <label
                        className="block text-sm font-medium mb-1"
                        htmlFor="account"
                      >
                        Calendar Account
                      </label>
                      <select
                        id="account"
                        className="form-select w-full"
                        value={selectedAccount || ""}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                          setSelectedAccount(e.target.value)
                        }
                        disabled={!accounts.length}
                      >
                        {accounts.map((account) => (
                          <option className='dark:bg-gray-800' key={account.email} value={account.email}>
                            {account.email}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Description */}
                    <FormTextArea
                      id="description"
                      label="Description"
                      {...register("description")}
                      error={errors.description?.message}
                    />

                    {/* Start Date/Time */}
                    <div>
                      <DatePickerField
                        label="Start Date"
                        value={watch("startDate")}
                        onChange={(date: Date) => setValue("startDate", date)}
                        showTimeSelect={!watch("isAllDay")}
                        dateFormat={
                          watch("isAllDay")
                            ? "MMMM d, yyyy"
                            : "MMMM d, yyyy h:mm aa"
                        }
                      />
                      {errors.startDate && (
                        <div className="text-xs mt-1 text-red-500">
                          {errors.startDate.message}
                        </div>
                      )}
                    </div>

                    {/* End Date/Time */}
                    <div>
                      <DatePickerField
                        label="End Date"
                        value={watch("endDate")}
                        onChange={(date: Date) => setValue("endDate", date)}
                        showTimeSelect={!watch("isAllDay")}
                        dateFormat={
                          watch("isAllDay")
                            ? "MMMM d, yyyy"
                            : "MMMM d, yyyy h:mm aa"
                        }
                      />
                      {errors.endDate && (
                        <div className="text-xs mt-1 text-red-500">
                          {errors.endDate.message}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Attendees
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
                        onSelect={(option: { id: string }) => {
                          const currentAttendees = watch("attendees");
                          if (currentAttendees.includes(option.id)) {
                            setValue(
                              "attendees",
                              currentAttendees.filter((id) => id !== option.id)
                            );
                          } else {
                            setValue("attendees", [
                              ...currentAttendees,
                              option.id,
                            ]);
                          }
                        }}
                        onRemove={(index: number) => {
                          const currentAttendees = [...watch("attendees")];
                          currentAttendees.splice(index, 1);
                          setValue("attendees", currentAttendees);
                        }}
                      />
                      {errors.attendees && (
                        <div className="text-xs mt-1 text-red-500">
                          {errors.attendees.message}
                        </div>
                      )}
                    </div>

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
                          Creating Event...
                        </div>
                      ) : (
                        "Create Event"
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

export default AddEventModal;
