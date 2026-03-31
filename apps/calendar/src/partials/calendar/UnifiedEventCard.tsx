import { format } from "date-fns";
import { EditIcon, Trash2 } from "lucide-react";
import moment from "moment-timezone";
import React, { useState } from "react";
import {
  ConvertedEvent,
  FetchedEvent,
  FetchedAppointment,
  Attendee,
} from "@rofodio/types/calendar";

interface UnifiedEventCardProps {
  item: ConvertedEvent | FetchedAppointment;
  userId: string;
  setOpenEditModal: (open: boolean) => void;
  setSelectedItemForEdit: (item: FetchedEvent | FetchedAppointment) => void;
  setItemToDelete: React.Dispatch<
    React.SetStateAction<ConvertedEvent | FetchedAppointment | null>
  >;
  setDeleteModalOpen: (open: boolean) => void;
}

const UnifiedEventCard = ({
  item,
  userId,
  setOpenEditModal,
  setSelectedItemForEdit,
  setItemToDelete,
  setDeleteModalOpen,
}: UnifiedEventCardProps) => {
  const [showAllAttendees, setShowAllAttendees] = useState(false);
  const isEvent = "originalTask" in item;

  // Handle timezone conversion for appointments
  const convertTimeToLocalTimezone = (
    date: string,
    time: string,
    sourceTimezone?: string
  ) => {
    try {
      const userTimezone = sourceTimezone || "UTC";
      let dateStr = date.includes("T") ? date.split("T")[0] : date;
      let timeStr = time.split(".")[0];

      const timeString = `${dateStr}T${timeStr}`;
      const sourceDate = moment.tz(timeString, userTimezone);
      
      if (!sourceDate.isValid()) {
        console.warn("Invalid date detected:", { date, time, sourceTimezone });
        return new Date();
      }

      return sourceDate.clone().tz(moment.tz.guess()).toDate();
    } catch (error) {
      console.warn("Error converting timezone:", error);
      return new Date(date);
    }
  };

  // Get formatted date/time based on item type
  const getFormattedDateTime = () => {
    if (isEvent) {
      const event = item as ConvertedEvent;
      return {
        date: event.eventStart 
          ? format(new Date(event.eventStart), "MMM d")
          : "N/A",
        time: event.eventStart
          ? format(new Date(event.eventStart), "h:mm a")
          : "12:00 AM",
        endTime: event.eventEnd
          ? format(new Date(event.eventEnd), "h:mm a")
          : null,
        fullDate: event.eventStart
          ? format(new Date(event.eventStart), "MMM dd, yyyy")
          : "N/A"
      };
    } else {
      const appointment = item as FetchedAppointment;
      const startTime = convertTimeToLocalTimezone(
        appointment.startTime,
        appointment.startTime.split("T")[1].split(".")[0],
        appointment.timezone
      );
      const endTime = appointment.endTime
        ? convertTimeToLocalTimezone(
            appointment.endTime,
            appointment.endTime.split("T")[1].split(".")[0],
            appointment.timezone
          )
        : null;

      return {
        date: format(startTime, "MMM dd, yyyy"),
        time: format(startTime, "h:mm a"),
        endTime: endTime ? format(endTime, "h:mm a") : null,
        fullDate: format(startTime, "MMM dd, yyyy")
      };
    }
  };

  const { date, time, endTime, fullDate } = getFormattedDateTime();

  // Get all attendees based on item type
  const getAllAttendees = () => {
    if (isEvent) {
      const event = item as ConvertedEvent;
      return [
        ...(event.originalTask?.attendees?.map(att => ({
          id: att._id || '',
          name: typeof att.name === "object" 
            ? `${att.name?.first || ''} ${att.name?.last || ''}`.trim() 
            : att.name || '',
          email: att.email || '',
          avatar: att.avatar || ''
        })) || []),
        ...(event.originalTask?.externalAttendees?.map(attendee => ({
          id: attendee._id || '',
          name: typeof attendee.name === "object" 
            ? `${attendee.name?.first || ''} ${attendee.name?.last || ''}`.trim()
            : attendee.name || '',
          email: attendee.email || '',
          avatar: attendee.avatar || '',
          isExternal: true
        })) || [])
      ];
    } else {
      const appointment = item as FetchedAppointment;
      return [
        ...(appointment.attendees?.map(att => ({
          id: att._id || '',
          name: typeof att.name === "object" 
            ? `${att.name?.first || ''} ${att.name?.last || ''}`.trim() 
            : att.name || '',
          email: att.email || '',
          avatar: att.avatar || ''
        })) || []),
        ...(appointment.guestDetails?.map(guest => ({
          id: `guest-${guest._id}`,
          name: guest.name || '',
          email: guest.email || '',
          avatar: 'avatar' in guest ? (typeof guest.avatar === 'string' ? guest.avatar : '') : '',
          isExternal: true
        })) || [])
      ];
    }
  };

  const attendees = getAllAttendees();
  const maxVisibleAttendees = 2;

  const renderAttendees = () => {
    const visibleAttendees = showAllAttendees
      ? attendees
      : attendees.slice(0, maxVisibleAttendees);

    return (
      <div className="mt-2">
        <h5 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
          Attendees
        </h5>
        <div className="flex flex-wrap gap-2">
          {visibleAttendees.map((attendee, index) => (
            <div key={index} className="flex items-center space-x-2">
              <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-xs">
                {attendee.avatar ? (
                  <img
                    src={attendee.avatar}
                    alt={attendee.name || attendee.email || ""}
                    className="w-full h-full rounded-full"
                  />
                ) : (
                  <span>
                    {attendee.name 
                      ? attendee.name.charAt(0).toUpperCase()
                      : attendee.email
                        ? attendee.email.charAt(0).toUpperCase()
                        : "N/A"}
                  </span>
                )}
              </div>
              <span className="text-xs text-gray-700 dark:text-gray-300">
                {attendee.name || attendee.email || "N/A"}
              </span>
            </div>
          ))}
          {attendees.length > maxVisibleAttendees && !showAllAttendees && (
            <button
              onClick={() => setShowAllAttendees(true)}
              className="text-xs text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300"
            >
              +{attendees.length - maxVisibleAttendees} more
            </button>
          )}
        </div>
      </div>
    );
  };

  const isRecurring = isEvent 
    ? (item as ConvertedEvent).originalTask?.isRecurring || 
      (item as ConvertedEvent).originalTask?.recurrencePattern
    : false;

  const isOwner =  userId === (item as ConvertedEvent).originalTask?.createdBy?.id

  return (
    <div
      className={`bg-white dark:bg-gray-700 rounded-lg shadow-sm p-3 border border-gray-100 dark:border-gray-600 hover:border-primary-300 dark:hover:border-primary-500 transition-colors duration-150 ${
        isEvent && (item as ConvertedEvent).type === "event" 
          ? "border-l-4 border-l-red-500 dark:border-l-red-500" 
          :  "border-l-4 border-l-purple-500 dark:border-l-purple-500"
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{date} · {time}{endTime && ` - ${endTime}`}</span>
        </div>
        {isOwner && (
          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if ('type' in item && item.type !== "appointment") {
                  const event = item as ConvertedEvent;
                  const eventId = event.originalTask?.id || event.id || event._id;
                  setSelectedItemForEdit({
                    id: eventId || "",
                    _id: eventId,
                    title: event.originalTask?.title || event.title || "",
                    startTime: event.originalTask?.startDate
                      ? new Date(event.originalTask.startDate).toISOString()
                      : new Date().toISOString(),
                    endTime: event.originalTask?.deadline
                      ? new Date(event.originalTask.deadline).toISOString()
                      : new Date().toISOString(),
                    attendees: event.originalTask?.attendees || [],
                    externalAttendees: event.originalTask?.externalAttendees || [],
                    description: event.originalTask?.description || event.description || "",
                    createdBy: event.originalTask?.createdBy || null,
                    isRecurring: !!event.originalTask?.isRecurring || !!event.originalTask?.recurrencePattern,
                    recurrencePattern: event.originalTask?.recurrencePattern,
                  });
                } else {
                  setSelectedItemForEdit((item as any).originalTask as FetchedAppointment);
                }
                setOpenEditModal(true);
              }}
              className="p-1 text-primary-500 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-400 transition-colors"
            >
              <EditIcon size={14} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setItemToDelete(item);
                setTimeout(() => {
                  setDeleteModalOpen(true);
                }, 0);
              }}
              className="p-1 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      <h4 className="font-medium text-gray-900 dark:text-gray-100 text-xs mb-1">
        {isEvent ? (item as ConvertedEvent).title : (item as FetchedAppointment).title}
      </h4>

      {isRecurring && (
        <span className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-1">
          <svg className="w-3 h-3 ml-1 mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Recurring
        </span>
      )}

      {item.description && (
        <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
          {item.description}
        </p>
      )}

      {attendees.length > 0 && renderAttendees()}
    </div>
  );
};

export default UnifiedEventCard;
