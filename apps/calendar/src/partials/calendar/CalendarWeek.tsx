// CalendarWeek.tsx
import React from "react";
import CalendarEvent from "./CalendarEvent";
import { ClickedTask, CombinedGeneralEvent } from "@rofodio/types/calendar";

interface CalendarWeekProps {
  weekStart: Date;
  weekEvents: CombinedGeneralEvent[];
  currentDate: Date;
  handleDailyView: (date: Date) => void;
  handleMoreClick: (
    date: Date,
    tasks: CombinedGeneralEvent[],
    event: React.MouseEvent<HTMLButtonElement>
  ) => void;
  isToday: (date: Date) => boolean;
  handleTaskClick: (task: ClickedTask) => void;
}

interface TaskPositions {
  [key: string]: number;
}

const CalendarWeek: React.FC<CalendarWeekProps> = ({
  weekStart,
  weekEvents,
  currentDate,
  handleDailyView,
  handleMoreClick,
  isToday,
  handleTaskClick,
}) => {
  const weekDays = [];
  let day = new Date(weekStart);

  // Generate week days
  for (let i = 0; i < 7; i++) {
    if (day.getMonth() === currentDate.getMonth()) {
      weekDays.push(day);
    } else {
      weekDays.push(null);
    }
    day = new Date(day);
    day.setDate(day.getDate() + 1);
  }

  const taskPositions: TaskPositions = {};
  const hiddenTaskIds = new Set();

  return (
    <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
      <svg className="sr-only">
        <defs>
          <pattern
            id="stripes"
            patternUnits="userSpaceOnUse"
            width="5"
            height="5"
            patternTransform="rotate(135)"
          >
            <line
              className="stroke-current text-gray-200 dark:text-gray-700 opacity-50"
              x1="0"
              y="0"
              x2="0"
              y2="5"
              strokeWidth="2"
            />
          </pattern>
        </defs>
      </svg>
      {weekDays.map((date, index) => {
        // Handle blank days
        if (!date) {
          return (
            <div
              key={`blank-${index}`}
              className="relative h-32 overflow-hidden border-r border-gray-200 dark:border-gray-700"
              style={{ background: "url(#stripes)" }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="100%"
                height="100%"
              >
                <rect width="100%" height="100%" fill="url(#stripes)" />
              </svg>
            </div>
          );
        }

        const dayEvents = weekEvents.filter((event) => {
          const start = event.eventStart ? new Date(event.eventStart) : null;
          const end = event.eventEnd ? new Date(event.eventEnd) : null;

          return (
            (start && end && start <= date && end >= date) ||
            (start && !end && start.toDateString() === date.toDateString()) ||
            (!start && end && end.toDateString() === date.toDateString()) ||
            (start && end && start.toDateString() === date.toDateString())
          );
        });

        const MAX_VISIBLE_EVENTS = 2;
        const nonHiddenEvents = dayEvents.filter(
          (event) => !hiddenTaskIds.has(event.id)
        );

        const visibleEvents = nonHiddenEvents.slice(0, MAX_VISIBLE_EVENTS);
        const hiddenEvents = nonHiddenEvents
          .slice(MAX_VISIBLE_EVENTS)
          .concat(dayEvents.filter((event) => hiddenTaskIds.has(event.id)));

        hiddenEvents.forEach((event) => hiddenTaskIds.add(event.id));
        visibleEvents.forEach((event, eventIndex) => {
          const eventId = event.id || "";

          if (visibleEvents.length === 2) {
            const firstTask = visibleEvents[0];
            const secondTask = visibleEvents[1];
            const firstTaskId = firstTask.id || "";
            const secondTaskId = secondTask.id || "";

            if (!taskPositions[firstTaskId]) {
              taskPositions[firstTaskId] = 0;
              if (!taskPositions[secondTaskId]) {
                taskPositions[secondTaskId] = 1;
              }
            }

            if (taskPositions[firstTaskId] === 1 && eventIndex === 0) {
              taskPositions[firstTaskId] = 1;
              taskPositions[secondTaskId] = 0;
            }
          } else {
            if (!taskPositions[eventId]) {
              taskPositions[eventId] = eventIndex;
            }
          }

          if (event.type === "google" && taskPositions[eventId] === undefined) {
            taskPositions[eventId] = eventIndex;
          }
        });
        const hiddenEventsCount = hiddenEvents.length;

        return (
          <div
            className={`relative bg-white dark:bg-gray-800 h-32 overflow-hidden
                      ${
                        index !== 6
                          ? "border-r border-gray-200 dark:border-gray-700"
                          : ""
                      }
                      ${
                        date.getMonth() !== currentDate.getMonth()
                          ? "bg-gray-50 dark:bg-gray-800/50"
                          : ""
                      }`}
            key={date.toISOString()}
          >
            <div className="absolute top-0 right-0 mt-1 mr-2">
              <button
                className={`inline-flex w-6 h-6 items-center justify-center text-sm font-medium text-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 ${
                  isToday(date)
                    ? "bg-primary-500 text-white"
                    : "text-gray-400 dark:text-gray-500"
                }`}
                onClick={() => handleDailyView(date)}
              >
                {date.getDate()}
              </button>
            </div>

            <div
              className="h-full flex flex-col justify-start pt-8 px-1 overflow-hidden"
              onClick={(e) => {
                e.stopPropagation;
                handleDailyView(date);
              }}
            >
              {visibleEvents.map((event) => {
                const taskPosition = event.id
                  ? taskPositions[event.id]
                  : undefined;
                return (
                  <CalendarEvent
                    key={`${event.id}-${date.toISOString()}`}
                    event={event}
                    date={date}
                    eventIndex={taskPosition ?? 0}
                    handleTaskClick={handleTaskClick}
                  />
                );
              })}
              {hiddenEventsCount > 0 && (
                <button
                  className="absolute bottom-1 left-1 right-1 text-xs text-center bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 py-1 rounded hover:bg-gray-200 dark:hover:bg-gray-600 maxh-6"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleMoreClick(date, dayEvents, e)
                  }}
                >
                  {hiddenEventsCount} more
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CalendarWeek;
