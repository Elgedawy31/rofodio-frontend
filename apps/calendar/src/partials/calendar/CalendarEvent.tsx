// CalendarEvent.tsx
import React from "react";
import { eventColor, normalizeDate } from "../../utils/calendarHelper";
import { ClickedTask, CombinedGeneralEvent } from "@rofodio/types/calendar";

interface CalendarEventProps {
  event: CombinedGeneralEvent;
  date: Date;
  eventIndex: number;
  handleTaskClick: (task: ClickedTask) => void;
}

const CalendarEvent: React.FC<CalendarEventProps> = ({
  event,
  date,
  eventIndex,
  handleTaskClick,
}) => {
  const start = event.eventStart
    ? normalizeDate(new Date(event.eventStart))
    : null;
  const end = event.eventEnd ? normalizeDate(new Date(event.eventEnd)) : null;
  const currentDate = normalizeDate(date);

  const shouldRender = (() => {
    // For recurring events, be more precise about checking if the event belongs on this date
    if (event.isRecurringInstance) {
      // For single-day events, only show on the exact day
      if (start && end) {
        // Check if start and end are on the same day
        const startDay = new Date(start).setHours(0, 0, 0, 0);
        const endDay = new Date(end).setHours(0, 0, 0, 0);

        if (startDay === endDay) {
          // Single day event - only show on that exact day
          return startDay === currentDate.getTime();
        } else {
          // Multi-day event - show on all days between start and end
          const currentDay = currentDate.getTime();
          return currentDay >= startDay && currentDay <= endDay;
        }
      }
    }

    // Default logic for non-recurring events or fallback
    return (
      (start && start.getTime() === currentDate.getTime()) ||
      (end && end.getTime() === currentDate.getTime()) ||
      (start && end && start < currentDate && end > currentDate) ||
      (start && !end && start.getTime() === currentDate.getTime())
    );
  })();

  if (!shouldRender) return null;

  const isFirstDay = start && currentDate.getTime() === start.getTime();
  const isLastDay = end && currentDate.getTime() === end.getTime();
  const isSunday = date.getDay() === 0;
  const isFirstDayOfMonth = date.getDate() === 1;
  const isContinuousTask = start && end && start < date && end > date;
  const shouldShowTaskName =
    isFirstDay || isSunday || (isFirstDayOfMonth && isContinuousTask);

  let style = `${eventColor(
    event.eventColor || "gray"
  )} text-xs p-1 overflow-hidden absolute left-0 right-0`;

  if (isFirstDay || (!start && end)) style += " rounded-l-lg ml-1";
  if (isLastDay || (start && !end)) style += " rounded-r-lg mr-1";
  if (!isFirstDay && !isLastDay && start && end) style += " -ml-1 -mr-1";

  const topPosition = `${eventIndex * 29 + 32}px`;

  return (
    <div
      key={`${event.id}-${date.toISOString()}`}
      className={`${style} max-h-6 cursor-pointer`}
      style={{ top: topPosition }}
      onClick={(e) => {
        e.stopPropagation();
        // Pass the updated originalTask with the specific date
        handleTaskClick({
          ...event.originalTask,
          specificDate: start ? new Date(start) : date,
        } as ClickedTask);
      }}
    >
      {(shouldShowTaskName || (!start && end) || (start && !end)) && (
        <span className="font-semibold max-h-3 pl-1">
          {event.eventName || "(No title)"}
        </span>
      )}
      {!shouldShowTaskName && start && end && "\u00A0"}
    </div>
  );
};

export default CalendarEvent;
