import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { AlignLeft, Archive, Download, EditIcon, PlayCircle, Trash2 } from "lucide-react";
import moment from "moment-timezone";
import { useDispatch } from "react-redux";

import { AppDispatch } from "../../store/Store";
import TaskContent from "./TaskContent";
import ModalAction from "@rofodio/ui/modal-action";
import { getIconSrc } from "@rofodio/utils/get-icon-src";
// import {
//   addSubTask,
//   fetchAllPersonalTasks,
//   updateSubTask,
// } from "@rofodio/store/tasks-slice";
import ArchiveTaskPopup from "./ArchiveTaskPopup";
import { eventColor } from "../../utils/calendarHelper";
import {
  CombinedGeneralEvent,
  Attendee,
  FetchedAppointment,
} from "@rofodio/types/calendar";
// import { Task } from "@rofodio/types/tasksKanban";
import showToast from "@rofodio/utils/show-toast";

interface TaskDetailModalProps {
  modalOpen: boolean;
  task: CombinedGeneralEvent;
  setModalOpen: (open: boolean) => void;
  setSelectedTask: (task: CombinedGeneralEvent) => void;
  // onTaskUpdate?: () => Promise<Task[]>;
  setOpenEditModal?: (open: boolean) => void;
  setSelectedAppointmentForEdit: React.Dispatch<
    React.SetStateAction<FetchedAppointment | null>
  >;
  setAppointmentToDelete?: (appointment: any) => void;
  setDeleteModalOpen?: (open: boolean) => void;
  setSelectedEventForEdit?: (event: any) => void;
  setOpenEditEventModal?: (open: boolean) => void;
  setEventToDelete?: (event: any) => void;
  setDeleteEventModalOpen?: (open: boolean) => void;
}

interface FormValues {
  title: string;
}

interface TimeConversionResult {
  date: Date;
  spansMultipleDays: boolean;
  affectedDates: string[];
}

interface FormattedDateResult {
  formattedDate: string;
  time: string;
}

interface UserWithRole {
  id: string;
  role: string;
}

interface GuestDetail {
  _id: string;
  email: string;
  name: string;
  responses: any[];
}

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  modalOpen,
  setModalOpen,
  task,
  setSelectedTask,
  // onTaskUpdate,
  setOpenEditModal,
  setSelectedAppointmentForEdit,
  setAppointmentToDelete,
  setDeleteModalOpen,
  setSelectedEventForEdit,
  setOpenEditEventModal,
  setEventToDelete,
  setDeleteEventModalOpen,
}) => {
  const getRecurringEventTimes = (
    task: CombinedGeneralEvent
  ): { startDate: string; deadline: string | null } => {
    // Check if this is a recurring event occurrence
    if (
      task?.isRecurringInstance ||
      (task?.isRecurring && task?.specificDate)
    ) {
      // Get original times to maintain the time portion
      const originalStart = new Date(task.startDate ?? "");
      const originalEnd = task.deadline ? new Date(task.deadline ?? "") : null;

      // Create new dates with the current occurrence day but original times
      // Use specificDate if available (this comes from calendar click)
      const occurrenceDate = task.specificDate
        ? new Date(task.specificDate as string)
        : new Date(
            (task.eventStart as string) ?? (task.startDate as string) ?? ""
          );

      // Create a new start date with specificDate but original time
      const adjustedStart = new Date(occurrenceDate);
      adjustedStart.setHours(
        originalStart.getHours(),
        originalStart.getMinutes(),
        originalStart.getSeconds(),
        originalStart.getMilliseconds()
      );

      // Create a new end date maintaining the same duration
      let adjustedEnd = null;
      if (originalEnd) {
        const durationMs = originalEnd.getTime() - originalStart.getTime();
        adjustedEnd = new Date(adjustedStart.getTime() + durationMs);
      }

      return {
        startDate: adjustedStart.toISOString(),
        deadline: adjustedEnd ? adjustedEnd.toISOString() : null,
      };
    }

    // If not recurring or no specificDate, return original dates
    return {
      startDate:
        typeof task.startDate === "string"
          ? task.startDate
          : task.startDate?.toISOString() || "",
      deadline:
        typeof task.deadline === "string"
          ? task.deadline
          : task.deadline?.toISOString() || null,
    };
  };

  const adjustedTimes = task
    ? getRecurringEventTimes(task)
    : { startDate: "", deadline: null };

  const {
    title,
    _id,
    description = "",
    attachments = [],
    type,
    subTasks = [],
    status,
    attendees = [],
    directInfo,
  } = task || {};

  if (type === "meeting") {
    task.title = task.name
  }

  if (type === "meeting" && task?.isPrivate) {
    task.description = "This is a private meeting."
  }

  const startDate = adjustedTimes.startDate || task?.startDate || task?.startTime;
  const deadline = adjustedTimes.deadline || task?.deadline;

  const [editSubTasks, setEditSubTasks] = useState<Record<string, boolean>>({});
  const [archiveTaskPopup, setArchiveTaskPopup] = useState(false);
  const dispatch = useDispatch<AppDispatch>();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isValid },
  } = useForm<FormValues>({
    defaultValues: {
      title: "",
    },
  });

  useEffect(() => {
    if (!modalOpen) {
      reset(); // Reset form and errors when modal is closed
      setEditSubTasks({});
    }
  }, [modalOpen, reset]);

  const user = useMemo<UserWithRole>(
    () => JSON.parse(localStorage.getItem("user") || "{}"),
    []
  );
  const role = user.role;

  const convertTimeToLocalTimezone = (
    date: string,
    time: string,
    sourceTimezone: string
  ): TimeConversionResult => {
    try {
      let dateStr = date;
      let timeStr = time;

      if (date.includes("T")) {
        dateStr = date.split("T")[0];
        timeStr = time.split(".")[0];
      }

      const timeString = `${dateStr}T${timeStr}`;
      const sourceDate = moment.tz(timeString, sourceTimezone);

      if (!sourceDate.isValid()) {
        console.warn("Invalid date detected:", { date, time, sourceTimezone });
        return {
          date: new Date(),
          spansMultipleDays: false,
          affectedDates: [dateStr],
        };
      }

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

  // const handleStatusChange = async (
  //   subtaskId: string,
  //   newStatus: boolean
  // ): Promise<void> => {
  //   try {
  //     // await dispatch(
  //     //   updateSubTask({
  //     //     taskId: _id || "",
  //     //     subTaskId: subtaskId,
  //     //     updates: { completed: newStatus },
  //     //   })
  //     // ).unwrap();

  //     // if (onTaskUpdate) {
  //     //   await onTaskUpdate();
  //     // }

  //     // Update the selectedTask state
  //     const updatedTask = {
  //       ...task,
  //       subTasks: task.subTasks?.map((subtask) =>
  //         subtask._id === subtaskId
  //           ? { ...subtask, completed: newStatus, archived: subtask.archived }
  //           : subtask
  //       ),
  //     };
  //     setSelectedTask(updatedTask);

  //     // Refresh tasks after update
  //     // dispatch(fetchAllPersonalTasks());
  //   } catch (error) {
  //     showToast("Failed to update task status", "error");
  //   }
  // };

  // async function submitSubtask(values: FormValues): Promise<void> {
  //   try {
  //     if (values.title.trim() === "") {
  //       return;
  //     }

  //     const newSubTaskId = Date.now().toString();

  //     await dispatch(
  //       addSubTask({
  //         id: _id || "",
  //         subTasks: [
  //           {
  //             title: values.title,
  //             completed: false,
  //             _id: newSubTaskId,
  //             archived: false,
  //           },
  //         ],
  //       })
  //     );

  //     // if (onTaskUpdate) {
  //     //   await onTaskUpdate();
  //     // }

  //     const updatedTask = {
  //       ...task,
  //       subTasks: [
  //         ...(task.subTasks || []),
  //         {
  //           _id: newSubTaskId,
  //           title: values.title,
  //           completed: false,
  //           archived: false,
  //         },
  //       ],
  //     };
  //     setSelectedTask(updatedTask);
  //     // Refresh the task list to get updated data
  //     dispatch(fetchAllPersonalTasks());

  //     reset();
  //   } catch (error) {
  //     showToast("Failed to add subtask", "error");
  //   }
  // }

  // const toggleEditSubTask = useCallback((subtaskId: string): void => {
  //   setEditSubTasks((prev) => {
  //     const newState = { ...prev };
  //     newState[subtaskId] = true;
  //     return newState;
  //   });
  // }, []);

  // const handleOpening = (subtaskId: string): void => {
  //   toggleEditSubTask(subtaskId);
  // };

  // const handleSubtaskUpdate = async (
  //   subtaskId: string,
  //   newTitle: string
  // ): Promise<void> => {
  //   const subtask = subTasks.find((st) => st._id === subtaskId);
  //   if (!subtask || subtask.title === newTitle) {
  //     setEditSubTasks({});
  //     return;
  //   }

  //   try {
  //     const updatedSubTasks = subTasks.map((st) =>
  //       st._id === subtaskId ? { ...st, title: newTitle } : st
  //     );

  //     const updatedTask = {
  //       ...task,
  //       subTasks: updatedSubTasks,
  //     };
  //     setSelectedTask(updatedTask);

  //     await dispatch(
  //       updateSubTask({
  //         taskId: _id || "",
  //         subTaskId: subtaskId,
  //         updates: { title: newTitle },
  //       })
  //     );

  //     // if (onTaskUpdate) {
  //     //   await onTaskUpdate();
  //     // }

  //     // Refresh tasks after update
  //     dispatch(fetchAllPersonalTasks());

  //     setEditSubTasks({});
  //   } catch (error) {
  //     showToast("Failed to update subtask title", "error");
  //     const originalSubTasks = subTasks.map((st) =>
  //       st._id === subtaskId ? { ...st, title: subtask.title } : st
  //     );
  //     setSelectedTask({
  //       ...task,
  //       subTasks: originalSubTasks,
  //     });
  //   }
  // };

  if (!task) {
    return null;
  }

  const formatDate = (
    dateString: string,
    format = "full"
  ): FormattedDateResult => {
    const date = new Date(dateString);
    let dateOptions: Intl.DateTimeFormatOptions;
    switch (format) {
      case "full":
        dateOptions = { weekday: "long", day: "numeric", month: "long" };
        break;
      case "dayOnly":
        dateOptions = { day: "numeric" };
        break;
      case "dayMonth":
        dateOptions = { day: "numeric", month: "long" };
        break;
      default:
        dateOptions = { weekday: "long", day: "numeric", month: "long" };
    }
    const timeOptions: Intl.DateTimeFormatOptions = {
      hour: "numeric",
      minute: "numeric",
      hour12: true,
    };

    const formattedDate = date.toLocaleDateString("en-US", dateOptions);
    const time = date.toLocaleTimeString("en-US", timeOptions).toLowerCase();

    return { formattedDate, time };
  };

  const areDatesInSameMonth = (date1: string, date2: string): boolean => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return (
      d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth()
    );
  };

  const areDatesOnSameDay = (date1: string, date2: string): boolean => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  };

  const getFormattedDateDisplay = (
    startDate?: string,
    deadline?: string | null
  ): string => {
    if (!startDate && !deadline) return "";

    // Special handling for appointments with timezone
    if (type === "appointment" && task.timezone) {
      try {
        if (!startDate) return "";

        // Convert start time
        const startTimeStr = new Date(startDate).toISOString();
        const convertedStart = convertTimeToLocalTimezone(
          startTimeStr,
          startTimeStr.split("T")[1],
          task.timezone as string
        );

        // Convert end time if exists
        const endTimeStr = deadline ? new Date(deadline).toISOString() : null;
        const convertedEnd = endTimeStr
          ? convertTimeToLocalTimezone(
              endTimeStr,
              endTimeStr.split("T")[1],
              task.timezone as string
            )
          : null;

        // Format the converted times
        const { formattedDate, time: startTime } = formatDate(
          convertedStart.date.toISOString()
        );
        if (convertedEnd) {
          const { time: endTime } = formatDate(convertedEnd.date.toISOString());
          return `${formattedDate} ⋅ ${startTime} – ${endTime}`;
        }
        return `${formattedDate} ⋅ ${startTime}`;
      } catch (error) {
        showToast("Error converting timezone", "error");
      }
    }

    const start = startDate ? new Date(startDate) : null;
    const end = deadline ? new Date(deadline) : null;

    // Special handling for events
    if (type === "event" && start) {
      const { formattedDate, time } = formatDate(start.toISOString());
      return `${formattedDate} ⋅ ${time}`;
    }

    if (start && end) {
      if (startDate && deadline && areDatesOnSameDay(startDate, deadline)) {
        if (!startDate || !deadline) return "";
        const { formattedDate, time: startTime } = formatDate(startDate);
        const { time: endTime } = formatDate(deadline);

        if (startTime === endTime) {
          return formattedDate;
        } else {
          return `${formattedDate} ⋅ ${startTime} – ${endTime}`;
        }
      } else if (
        startDate &&
        deadline &&
        areDatesInSameMonth(startDate, deadline)
      ) {
        if (!startDate || !deadline) return "";
        const { formattedDate: startDay } = formatDate(startDate, "dayMonth");
        const { formattedDate: endDayMonth } = formatDate(deadline, "dayOnly");
        return `${startDay} - ${endDayMonth}`;
      } else {
        if (!startDate || !deadline) return "";
        const { formattedDate: startFormatted, time: startTime } =
          formatDate(startDate);
        const { formattedDate: endFormatted, time: endTime } =
          formatDate(deadline);
        return `${startFormatted}${
          startTime !== "12:00 am" ? ` ${startTime}` : ""
        } - ${endFormatted}${endTime !== "12:00 am" ? ` ${endTime}` : ""}`;
      }
    } else {
      const dateToUse = start || end;
      if (!dateToUse) return "";
      const { formattedDate, time } = formatDate(dateToUse.toISOString());
      return `${formattedDate}${time !== "12:00 am" ? ` ${time}` : ""}`;
    }
  };

  if (!type) {
    task.type = "project";
  }

  return (
    <div className="">
      <ModalAction
        id="taskDetails-modal"
        modalOpen={modalOpen}
        setModalOpen={setModalOpen}
      >
        <div className="flex flex-col h-full">
          {/* Modal header */}
          <p className="text-gray-900 text-lg dark:text-gray-100 mb-6 text-center">
            {type === "appointment"
              ? "Appointment Details"
              : type === "event"
                ? "Event Details"
                : type === "meeting"
                  ? "Meeting Details"
                  : "Task Details"}
            {type === "meeting" && !task.name && (
              <span className="text-sm text-gray-500 ml-2">(No title)</span>
            )}
            {type === "meeting" && task.isPrivate && (
              <span className="text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-1 rounded-full ml-2">
                Private
              </span>
            )}
          </p>

          <div className=" flex items-center gap-2 mb-5">
            {/* Icon */}
            <div
              className={`w-3 h-3 ${
                type === "google"
                  ? eventColor("indigo")
                  : type === "appointment"
                    ? eventColor("appointment")
                    : type === "event"
                      ? eventColor("red")
                      : type === "meeting"
                        ? eventColor("#9CA3AF")
                        : eventColor(status || "default")
              } rounded-full  flex-shrink-0`}
            ></div>
            <div className="flex justify-between items-center w-full ">
              <div className="text-md font-medium text-gray-800 dark:text-gray-100 capitalize ">
                {title || "(No title)"}
              </div>
              {/* for dates */}
              {(startDate || deadline) && (
                <div className="flex justify-start gap-2 mr-5 ">
                  <p className="text-gray-600  dark:text-red-400 font-normal text-sm underline">
                    {getFormattedDateDisplay(
                      startDate ? startDate.toString() : undefined,
                      deadline ? deadline.toString() : undefined
                    )}
                  </p>
                </div>
              )}

              {type !== "google" &&
                ((type === "appointment" && user.id === task.host) ||
                (type === "event" && user.id === task.createdBy?.id) ||
                (type &&
                  !["appointment", "event"].includes(type) &&
                  user.id === task.createdBy?.id) ? (
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setModalOpen(false);
                        if (type === "appointment") {
                          const appointmentId =
                            (task.originalTask as any)?.id ||
                            task._id ||
                            (task as any).id;
                          setSelectedAppointmentForEdit?.({
                            _id: appointmentId as string,
                            id: appointmentId as string,
                            title: title || "",
                            description: description || "",
                            startTime: startDate
                              ? new Date(startDate).toISOString()
                              : "",
                            endTime: deadline
                              ? new Date(deadline).toISOString()
                              : "",
                            attendees: (attendees as Attendee[]) || [],
                            timezone: task.timezone || "UTC",
                            host: task.host || "",
                            duration: 60,
                            status: "scheduled",
                            guestDetails: task.guestDetails || [],
                            previousTimes: [],
                            rescheduleCount: 0,
                            createdAt: task.createdAt || "",
                            updatedAt: task.updatedAt || "",
                          });
                          setOpenEditModal?.(true);
                        } else if (type === "event") {
                          const eventId =
                            (task.originalTask as any)?.id ||
                            (task as any).id ||
                            task._id;
                          const isRecurring =
                            (task as any).isRecurring ||
                            (task as any).recurrencePattern ||
                            (task.originalTask as any)?.isRecurring ||
                            (task.originalTask as any)?.recurrencePattern;
                          const isSpecificOccurrence =
                            !!task.specificDate ||
                            !!task.eventStart ||
                            (task as any).isRecurringInstance;

                          // Pass all the necessary data for both editing options
                          setSelectedEventForEdit?.({
                            id: eventId,
                            _id: eventId,
                            title: title,
                            startTime: startDate
                              ? new Date(startDate).toISOString()
                              : "",
                            endTime: deadline
                              ? new Date(deadline).toISOString()
                              : "",
                            attendees: attendees || [],
                            externalAttendees: task.externalAttendees || [],
                            description: description || "",
                            createdBy: task.createdBy || {},
                            isRecurring: isRecurring,
                            recurrencePattern:
                              (task as any).recurrencePattern ||
                              (task.originalTask as any)?.recurrencePattern,
                            // For specific occurrence information
                            isRecurringInstance: isSpecificOccurrence,
                            specificDate:
                              task.specificDate ||
                              task.eventStart ||
                              (isSpecificOccurrence ? startDate : ""),
                            occurrenceIndex: (task as any).occurrenceIndex,
                            // Original dates for the recurring series
                            originalStartDate:
                              (task.originalTask as any)?.startDate ||
                              startDate,
                            originalEndDate:
                              (task.originalTask as any)?.deadline || deadline,
                          });

                          setOpenEditEventModal?.(true);
                        } else {
                          setSelectedTask(task);
                        }
                      }}
                      className="p-1 text-primary-500 hover:text-primary-500 dark:text-primary-400 dark:hover:text-blue-400 transition-colors"
                    >
                      <EditIcon size={16} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setModalOpen(false);
                        if (type === "appointment") {
                          const appointmentId =
                            (task.originalTask as any)?.id ||
                            task._id ||
                            (task as any).id;

                          setAppointmentToDelete?.({
                            id: appointmentId as string,
                            _id: appointmentId as string,
                            title: title as string,
                            originalTask: {
                              id: appointmentId as string,
                            },
                          });
                          setTimeout(() => {
                            setDeleteModalOpen?.(true);
                          }, 0);
                        } else if (type === "event") {
                          // Get ID from all possible locations
                          const eventId =
                            (task.originalTask as any)?.id ||
                            (task as any).id ||
                            task._id;

                          const isSpecificOccurrence =
                            !!task.specificDate || !!task.eventStart;

                          setEventToDelete?.({
                            id: eventId as string,
                            _id: eventId as string,
                            title: title as string,
                            originalTask: task.originalTask || task,
                            // Include recurring information
                            eventStart: task.eventStart || task.startDate,
                            // Mark as from the details modal
                            isFromDetailsModal: true,
                            // If this was opened from a specific date view (like clicking on calendar)
                            specificDate: isSpecificOccurrence
                              ? new Date(
                                  (task.specificDate as string) ||
                                    (task.eventStart as string) ||
                                    (task.startDate as string) ||
                                    ""
                                )
                              : null,
                          });
                          setTimeout(() => {
                            setDeleteEventModalOpen?.(true);
                          }, 0);
                        }
                      }}
                      className="p-1 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ) : null)}
            </div>
          </div>
          {/* Modal content */}
          <div className="flex-grow overflow-hidden flex flex-col ">
            {/* Description */}
            <div className="flex space-x-2">
              <AlignLeft size={20} />
              <div
                className={`mb-4 capitalize text-sm ${
                  !description && "flex-grow"
                } `}
              >
                {type === "appointment" && !description ? (
                  (task.guestDetails as GuestDetail[])?.[0]?.responses?.[0]
                    ?.answer ||
                  description || (
                    <p className="text-sm text-gray-500 text-center">
                      There is no description!
                    </p>
                  )
                ) : description ? (
                  description
                ) : (
                  <p className="text-sm text-gray-500 text-center">
                    There is no description!
                  </p>
                )}
              </div>
            </div>

            {/* Attendees section for appointments and google events */}
              {(type === "appointment" ||
              type === "google" ||
              type === "event" ||
              type === "meeting") &&
              (attendees?.length > 0 ||
                directInfo ||
                (type === "appointment" && task.guestDetails && attendees?.length > 0) ||
                (type === "meeting" && task.isPrivate && task.invitees && task.invitees?.length > 0 ))
                 && (
                <div className="flex flex-col space-y-2 mb-4 py-3">
                  <p className="text-gray-900 dark:text-gray-100 text-sm">
                    Attendees
                  </p>

                  <div className="flex flex-col gap-2 overflow-y-auto max-h-44 custom-scrollbar">
                    {/* Show directInfo if present and type is direct */}
                    {type === "appointment" && directInfo && (
                      <div className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-1 w-fit">
                        <div className="w-8 h-8 rounded-full border dark:border-gray-300 border-gray-500 shadow-md flex items-center justify-center bg-primary-500 text-white text-xs">
                          {directInfo.requesterName
                            .split(" ")
                            .slice(0, 2)
                            .map((name) => name[0])
                            .join("")
                            .toUpperCase()}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-xs font-medium text-gray-900 dark:text-gray-100">
                            {directInfo.requesterName}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {directInfo.requesterEmail}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Regular attendees */}
                    {attendees?.map((attendee: any) => {
                      if (!attendee) return null;

                      const isEventAttendee =
                        typeof attendee === "object" &&
                        "name" in attendee &&
                        typeof attendee.name === "string";

                      if (isEventAttendee) {
                        const displayName =
                          attendee.name ||
                          attendee.email ||
                          "External Attendee";
                        let initials = "EA";
                        if (
                          typeof attendee.name === "string" &&
                          attendee.name
                        ) {
                          initials = attendee.name
                            .split(" ")
                            .slice(0, 2)
                            .map((n: string) => n[0])
                            .join("")
                            .toUpperCase();
                        } else if (attendee.email && attendee.email[0]) {
                          initials = attendee.email[0].toUpperCase();
                        }

                        return (
                          <div
                            key={attendee.id || attendee.email || Math.random()}
                            className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-1 w-fit"
                          >
                            {attendee.avatar ? (
                              <img
                                src={attendee.avatar}
                                alt={
                                  typeof displayName === "string"
                                    ? displayName
                                    : `${displayName.first || ""} ${
                                        displayName.last || ""
                                      }`.trim()
                                }
                                className="w-8 h-8 rounded-full"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full border dark:border-gray-300 border-gray-500 shadow-md flex items-center justify-center bg-primary-500 text-white text-xs">
                                {initials}
                              </div>
                            )}
                            <div className="flex flex-col">
                              <span className="text-xs font-medium text-gray-900 dark:text-gray-100">
                                {typeof displayName === "string"
                                  ? displayName
                                  : `${displayName.first || ""} ${
                                      displayName.last || ""
                                    }`.trim()}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {attendee.email}
                              </span>
                            </div>
                          </div>
                        );
                      }

                      let displayName = "External Attendee";
                      let initials = "EA";

                      if (attendee?.name && typeof attendee.name !== "string") {
                        displayName = `${attendee.name?.first || ""} ${
                          attendee.name?.last || ""
                        }`.trim();
                        initials = `${attendee.name?.first?.[0] || ""}${
                          attendee.name?.last?.[0] || ""
                        }`.toUpperCase();
                      } else if (attendee?.email) {
                        displayName = attendee.email;
                        if (attendee.email[0]) {
                          initials = attendee.email[0].toUpperCase();
                        }
                      }

                      return (
                        <div
                          key={attendee?.email || Math.random()}
                          className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-1 w-fit"
                        >
                          {attendee?.avatar ? (
                            <img
                              src={attendee.avatar}
                              alt={displayName}
                              className="w-8 h-8 rounded-full"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full border dark:border-gray-300 border-gray-500 shadow-md flex items-center justify-center bg-primary-500 text-white text-xs">
                              {initials}
                            </div>
                          )}
                          <div className="flex flex-col">
                            <span className="text-xs font-medium text-gray-900 dark:text-gray-100">
                              {displayName}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {attendee?.email || "No email provided"}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                    {/* meeting invitees */}
                    {task.invitees?.map((invitee: any) => {
                      if (!invitee) return null;

                      const displayName = `${invitee?.name?.first} ${invitee?.name?.last}`
                      const initials = `${invitee?.name?.first[0].toUpperCase()}${invitee?.name?.last[0].toUpperCase()}`
                      return (
                        <div
                          key={invitee?.email || Math.random()}
                          className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-1 w-fit"
                        >
                          {invitee?.avatar ? (
                            <img
                              src={invitee.avatar}
                              alt={displayName}
                              className="w-8 h-8 rounded-full"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full border dark:border-gray-300 border-gray-500 shadow-md flex items-center justify-center bg-primary-500 text-white text-xs">
                              {initials}
                            </div>
                          )}
                          <div className="flex flex-col">
                            <span className="text-xs font-medium text-gray-900 dark:text-gray-100">
                              {displayName}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {invitee?.email || "No email provided"}
                            </span>
                          </div>
                        </div>
                      );
                    })}

                    {/* Guest Details */}
                    {type === "appointment" &&
                      task.guestDetails &&
                      task.guestDetails.map((guest, index) => (
                        <div
                          key={guest._id || `guest-${index}`}
                          className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-1 w-fit"
                        >
                          <div className="w-8 h-8 rounded-full border dark:border-gray-300 border-gray-500 shadow-md flex items-center justify-center bg-primary-500 text-white text-xs">
                            {guest?.name
                              ? typeof guest.name === "string"
                                ? guest.name.trim().charAt(0)?.toUpperCase()
                                : "N"
                              : guest?.email && typeof guest.email === "string"
                                ? guest.email.charAt(0)?.toUpperCase()
                                : "N"}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs font-medium text-gray-900 dark:text-gray-100">
                              {guest?.name || "External Attendee"}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {guest?.email}
                            </span>
                          </div>
                        </div>
                      ))}

                    {/* External Attendees */}
                    {(type === "appointment" || type === "event") &&
                      task.externalAttendees?.map((email, index) => (
                        <div
                          key={`external-${index}`}
                          className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-1 w-fit"
                        >
                          <div className="w-8 h-8 rounded-full border dark:border-gray-300 border-gray-500 shadow-md flex items-center justify-center bg-gray-500 text-white text-xs">
                            {typeof email === "string"
                              ? (email as string).charAt(0).toUpperCase()
                              : "E"}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-xs font-medium text-gray-900 dark:text-gray-100">
                              External Attendee
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {typeof email === "string"
                                ? email
                                : JSON.stringify(email)}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

            {/* Attachments */}
            {type !== "appointment" &&
              type !== "google" &&
              type !== "event" &&
              type !== "meeting" && (
                <div className="flex flex-col items-center space-x-2 my-2 border-b border-t border-gray-200 dark:border-gray-700 py-3">
                  {/* <i className="fa-solid fa-paperclip text-[20px]"></i> */}
                  <p className="text-gray-900 dark:text-gray-100 mb-2 text-sm self-start">
                    Attachments
                  </p>

                  {attachments && attachments.length > 0 ? (
                    <div className="flex flex-col gap-2 mb-3 px-1 self-start">
                      {attachments?.map((attachment, index) => (
                        <div key={index} className="flex gap-1 items-center">
                          <img
                            className="w-6 h-6"
                            src={getIconSrc(attachment) || undefined}
                            alt="File icon"
                          />
                          <p className="text-sm">
                            {attachment?.split("/").pop()?.split("_").pop() ||
                              attachment}
                          </p>
                          <a href={attachment}>
                            <Download
                              className="text-gray-500 hover:text-primary-500 ms-2"
                              size={20}
                            />
                          </a>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm mx-auto text-gray-500 ">
                      No available attachments yet.
                    </p>
                  )}
                </div>
              )}

            {/* subtasks */}
            {type !== "google" &&
              type !== "appointment" &&
              type !== "event" &&
              type !== "meeting" &&
              type !== "project" && (
                <>
                  <div className="mb-4 flex-grow overflow-hidden">
                    <p className="text-gray-900 dark:text-gray-100 mb-2 text-sm">
                      Subtasks
                    </p>
                    <div className="overflow-y-auto custom-scrollbar max-h-[200px] pr-2">
                      {subTasks && subTasks.length > 0 ? (
                        subTasks.map((sub, index) => (
                          <div
                            key={`${sub._id}-${index}`}
                            className="py-2 my-1 px-3 rounded-lg bg-gray-100 dark:bg-gray-700 flex justify-between items-center "
                          >
                            <TaskContent
                              key={`${sub._id}-${index}`}
                              title={sub.title}
                              status={sub.completed.toString()}
                              // handleStatusChange={handleStatusChange}
                              isSubtask={true}
                              taskId={sub._id}
                              setTaskDetailsModalOpen={() => {}}
                              editSubTask={editSubTasks[sub._id]}
                              // onUpdate={(newTitle) =>
                              //   handleSubtaskUpdate(sub._id, newTitle)
                              // }
                            />
                            <button
                              className={`btn dark:bg-gray-600 dark:hover:bg-gray-800 hover:bg-gray-200 bg-white 
                            ${editSubTasks[sub._id] ? "hidden" : ""}`}
                              // onClick={() => handleOpening(sub._id)}
                            >
                              <EditIcon
                                className="text-primary-400"
                                size={18}
                              />
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-sm text-gray-500 text-center">
                          No subtasks yet.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Submit form */}

                  {/* <form onSubmit={handleSubmit(submitSubtask)}>
                    <div>
                      <label
                        className="block text-sm font-medium mb-1"
                        htmlFor="title"
                      >
                        + Add Subtask
                      </label>
                      <div className="flex gap-2 items-center">
                        <div className="relative flex gap-2 grow">
                          <input
                            id="title"
                            className={`form-textarea w-full px-2 py-2.5 ${
                              errors.title ? "border-red-300" : ""
                            }`}
                            required
                            {...register("title", {
                              required: "Title is required",
                            })}
                          />
                        </div>
                        <button
                          className="flex justify-center items-center text-gray-400 dark:text-gray-500 hover:text-primary-500 dark:hover:text-primary-500 text-3xl cursor-pointer"
                          type="submit"
                          disabled={!isDirty || !isValid}
                        >
                          <span>+</span>
                        </button>
                      </div>
                      {errors.title && (
                        <div className="text-xs mt-1 text-red-500">
                          {errors.title.message}
                        </div>
                      )}
                    </div>
                  </form> */}
                </>
              )}
          </div>
            {type === "meeting" ? (
              <div className="flex justify-center mt-4">
                <button
                  onClick={() => {
                    const meetingName = task.name?.replace(/ /g, "-");
                    window.location.href = `/teamApp/meeting/${meetingName|| "untitled"}`;
                  }}
                  disabled={!areDatesOnSameDay(
                    new Date().toISOString(),
                    typeof adjustedTimes.startDate === 'string' 
                      ? adjustedTimes.startDate 
                      : typeof task.startDate === 'string'
                        ? task.startDate
                        : ""
                  )}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg transition-all duration-200
                    bg-primary-600 hover:bg-primary-700 text-white shadow-lg hover:shadow-xl
                    disabled:bg-gray-400 disabled:hover:bg-gray-400 disabled:cursor-not-allowed`}
                >
                  <PlayCircle size={18} />
                  Join Meeting
                </button>
              </div>
            ) : type !== "google" &&
              type !== "appointment" &&
              type !== "event" &&
              type !== "meeting" &&
              type !== "project" &&
              role === "admin" ? (
              <div className="flex justify-center">
                <button
                  className="flex items-center justify-center gap-2 rounded-md p-[5px] text-start border-1 border-transparent hover:border-teal-700 bg-transparent hover:bg-teal-700 text-teal-700 hover:text-white transition-all duration-200 w-fit"
                  onClick={(e) => {
                    e.stopPropagation();
                    setArchiveTaskPopup(true);
                  }}
                >
                  <Archive size={18} />
                  <span>Archive</span>
                </button>
              </div>
            ) : null}
          <ArchiveTaskPopup
            task={task}
            modalOpen={archiveTaskPopup}
            setModalOpen={setArchiveTaskPopup}
            onArchiveComplete={() => {
              setModalOpen(false);
              // onTaskUpdate?.();
            }}
          />
        </div>
      </ModalAction>
      {/* End */}
    </div>
  );
};

export default memo(TaskDetailModal);
