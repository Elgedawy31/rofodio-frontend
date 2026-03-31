import { ConvertedEvent, FetchedEvent } from "@rofodio/types/calendar";

export const transformEventsForSidebar = (
  rawEvents: FetchedEvent[] | null | undefined
): ConvertedEvent[] => {
  if (!rawEvents || !Array.isArray(rawEvents) || rawEvents.length === 0) {
    return [];
  }

  return rawEvents.map((evt) => {
    const startDate = new Date(evt.startTime);
    startDate.setHours(0, 0, 0, 0);

    const endDate = new Date(evt.endTime);
    endDate.setHours(23, 59, 59, 999);

    // Handle recurring event display with icon
    const eventName = evt.recurrencePattern ? `${evt.title} 🔄` : evt.title;

    return {
      id: evt.id || evt._id || `event-${Date.now()}`,
      eventStart: startDate,
      eventEnd: endDate,
      eventName,
      eventColor: "red",
      description: evt.description || "",
      status: "event",
      type: "event",
      originalTask: {
        id: evt.id || evt._id || `event-${Date.now()}`,
        deadline: evt.endTime,
        startDate: evt.startTime,
        title: evt.title,
        description: evt.description || "",
        type: "event",
        attendees: evt.attendees || [],
        externalAttendees: evt.externalAttendees || [],
        createdBy: evt.createdBy || {
          id: "unknown",
          email: "unknown@example.com",
          name: "Unknown User",
          avatar: null,
        },
        isRecurring: !!evt.recurrencePattern,
        recurrencePattern: evt.recurrencePattern,
      },
    };
  });
};
