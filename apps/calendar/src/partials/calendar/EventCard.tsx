import { format } from "date-fns";
import { EditIcon, Trash2 } from "lucide-react";
import React, { useState } from "react";
import {
  ConvertedEvent,
  FetchedEvent,
  Attendee,
} from "@rofodio/types/calendar";

interface EventCardProps {
  event: ConvertedEvent;
  userId: string;
  setOpenEditEventModal: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedEventForEdit: React.Dispatch<
    React.SetStateAction<FetchedEvent | null>
  >;
  setEventToDelete: React.Dispatch<React.SetStateAction<ConvertedEvent | null>>;
  setDeleteEventModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const EventCard = ({
  event,
  userId,
  setOpenEditEventModal,
  setSelectedEventForEdit,
  setEventToDelete,
  setDeleteEventModalOpen,
}: EventCardProps) => {
  const createdById = event.originalTask?.createdBy?.id;
  const [showAllAttendees, setShowAllAttendees] = useState(false);

  const attendees = event.originalTask?.attendees || [];
  const externalAttendees = event.originalTask?.externalAttendees || [];

  const renderAttendees = (attendees: Attendee[], isExternal = false) => {
    const maxVisible = 2;
    const visibleAttendees = showAllAttendees
      ? attendees
      : attendees.slice(0, maxVisible);
    return (
      <div className="mt-2">
        <h5 className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
          {isExternal ? "External Attendees" : "Attendees"}
        </h5>
        <div className="flex flex-wrap gap-2">
          {visibleAttendees.map((attendee, index) => {
            return (
              <div key={index} className="flex items-center space-x-2">
                <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center text-xs">
                  {attendee.avatar ? (
                    <img
                      src={attendee.avatar}
                      alt={
                        typeof attendee.name === "string"
                          ? attendee.name
                          : attendee.email || ""
                      }
                      className="w-full h-full rounded-full"
                    />
                  ) : (
                    <span>
                      {typeof attendee === "string"
                        ? (attendee as string).charAt(0).toUpperCase()
                        : attendee.name
                          ? (attendee.name as string).charAt(0).toUpperCase()
                          : attendee.email
                            ? (attendee.email as string).charAt(0).toUpperCase()
                            : "N/A"}
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-700 dark:text-gray-300">
                  {typeof attendee === "string"
                    ? attendee
                    : typeof attendee.name === "object"
                      ? `${attendee.name.first || ""} ${attendee.name.last || ""}`.trim()
                      : attendee.name || attendee.email || "N/A"}
                </span>
              </div>
            );
          })}
          {attendees.length > maxVisible && !showAllAttendees && (
            <button
              onClick={() => setShowAllAttendees(true)}
              className="text-xs text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300"
            >
              +{attendees.length - maxVisible} more
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      key={event.id || event._id}
      className={`bg-white dark:bg-gray-700 rounded-lg shadow-sm p-3 border border-gray-100 dark:border-gray-600 hover:border-indigo-300 dark:hover:border-indigo-500 transition-colors duration-150 ${
        event.type === "event" ? "border-l-4 border-l-red-500" : ""
      }`}
    >
      <div className="flex justify-between">
        <h4 className="font-medium text-gray-900 dark:text-gray-100 text-xs mb-1">
          {event.title}
        </h4>
        {event.type === "event" && userId === createdById && (
          <div className="flex gap-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                const eventId = event.originalTask?.id || event.id || event._id;
                setSelectedEventForEdit({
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
                  externalAttendees:
                    event.originalTask?.externalAttendees || [],
                  description:
                    event.originalTask?.description || event.description || "",
                  createdBy: event.originalTask?.createdBy || null,
                  isRecurring:
                    !!event.originalTask?.isRecurring ||
                    !!event.originalTask?.recurrencePattern,
                  recurrencePattern: event.originalTask?.recurrencePattern,
                });
                setOpenEditEventModal(true);
              }}
              className="p-1 text-primary-500 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-400 transition-colors"
            >
              <EditIcon size={14} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                const eventId = event.originalTask?.id || event.id || event._id;
                setEventToDelete({
                  ...event,
                  id: eventId || "",
                  _id: eventId,
                  title: event.originalTask?.title || event.title || "",
                  originalTask: event.originalTask,
                  isFromDetailsModal: false,
                });
                setTimeout(() => {
                  setDeleteEventModalOpen(true);
                }, 0);
              }}
              className="p-1 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
        <svg
          className="w-3 h-3"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span>
          {event.eventStart ? (
            <>
              {format(new Date(event.eventStart), "MMM d")}
              {" · "}
              {format(new Date(event.eventStart), "h:mm a")}
              {event.eventEnd && (
                <> - {format(new Date(event.eventEnd), "h:mm a")}</>
              )}
            </>
          ) : (
            "12:00 AM"
          )}
        </span>
        {event.originalTask?.isRecurring ||
        event.originalTask?.recurrencePattern ? (
          <span className="flex items-center">
            <svg
              className="w-3 h-3 ml-1 mr-0.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            <span className="text-xs">Recurring</span>
          </span>
        ) : null}
      </div>
      {event.description && (
        <p className="text-xs text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
          {event.description}
        </p>
      )}
      {attendees.length > 0 && renderAttendees(attendees)}
      {externalAttendees.length > 0 && renderAttendees(externalAttendees, true)}
    </div>
  );
};

export default EventCard;
