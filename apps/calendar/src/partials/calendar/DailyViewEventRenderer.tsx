import React, { useState } from "react";
import moment from "moment-timezone";
import {
  afterEndColor,
  beforeColor,
  eventColor,
  afterColor,
  beforeEndColor,
} from "../../utils/calendarHelper";
import { CombinedGeneralEvent } from "@rofodio/types/calendar";
import showToast from "@rofodio/utils/show-toast";
import AddAppointmentModal from "./AddAppointmentModal";

interface OverlapData {
  count: number;
  index: number;
  totalOverlaps: number;
}

interface DailyViewEventRendererProps {
  events: CombinedGeneralEvent[];
  date: Date | null;
  handleTaskClick: (task: CombinedGeneralEvent) => void;
  onAddEvent?: (startTime: Date, endTime: Date) => void;
}

interface TimeConversionResult {
  date: Date;
  spansMultipleDays: boolean;
  affectedDates: string[];
}

const DailyViewEventRenderer: React.FC<DailyViewEventRendererProps> = ({
  events,
  date,
  handleTaskClick,
  onAddEvent,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clickedTime, setClickedTime] = useState<Date | null>(null);
  const hourHeight = 60; // Height for each hour in pixels
  const defaultEventDuration = 30; // Default duration in minutes for events at 00:00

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

  const isSameDay = (date1: Date, date2: Date): boolean => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

  const getEventTimes = (
    event: CombinedGeneralEvent
  ): { eventStart: Date; eventEnd: Date; isMultiDay: boolean } => {
    let start: Date | null = null;
    let end: Date | null = null;

    // For meeting events with pre-calculated times, use them directly
    if (event.type === "meeting" && event.eventStart && event.eventEnd) {
      return {
        eventStart: new Date(event.eventStart),
        eventEnd: new Date(event.eventEnd),
        isMultiDay: false
      };
    }

    const originalTask = event.originalTask || ({} as any);

    if (event.isRecurringInstance && event.eventStart) {
      // Use the current occurrence date rather than the original rule start date
      const eventDate = new Date(event.eventStart);
      // Get time from the original start/end
      const startDateStr = originalTask.startDate as string | Date;
      const deadlineStr = originalTask.deadline as string | Date;

      const originalStart = startDateStr ? new Date(startDateStr) : new Date();
      const originalEnd = deadlineStr
        ? new Date(deadlineStr)
        : new Date(originalStart.getTime() + 60 * 60 * 1000);

      // Create a new date with the current day but original time
      start = new Date(eventDate);
      start.setHours(
        originalStart.getHours(),
        originalStart.getMinutes(),
        originalStart.getSeconds()
      );

      // Calculate end using the original duration
      const durationMs = originalEnd.getTime() - originalStart.getTime();
      end = new Date(start.getTime() + durationMs);
    }
    // Handle appointment type with timezone conversion
    else if (
      event.type === "appointment" &&
      originalTask &&
      originalTask.timezone
    ) {
      const appointmentTask = originalTask as any;

      // Convert start time using the ISO string
      if (appointmentTask.startDate) {
        const startTimeStr =
          typeof appointmentTask.startDate === "string"
            ? appointmentTask.startDate
            : (appointmentTask.startDate as Date).toISOString();

        const startConversion = convertTimeToLocalTimezone(
          startTimeStr,
          startTimeStr.split("T")[1],
          appointmentTask.timezone
        );
        start = startConversion.date;
      }

      // Convert end time using the ISO string
      if (appointmentTask.deadline) {
        const endTimeStr =
          typeof appointmentTask.deadline === "string"
            ? appointmentTask.deadline
            : (appointmentTask.deadline as Date).toISOString();

        const endConversion = convertTimeToLocalTimezone(
          endTimeStr,
          endTimeStr.split("T")[1],
          appointmentTask.timezone
        );
        end = endConversion.date;
      }
    } else {
      // Default handling for non-appointment events
      const startDateStr = originalTask.startDate as string | Date | undefined;
      const deadlineStr = originalTask.deadline as string | Date | undefined;

      start = startDateStr ? new Date(startDateStr) : null;
      end = deadlineStr ? new Date(deadlineStr) : null;
    }

    // Create a copy of the date to avoid modifying the original
    const currentDate = date ? new Date(date) : new Date();
    const dayStart = new Date(currentDate.setHours(0, 0, 0, 0));
    const dayEnd = new Date(new Date(currentDate).setHours(23, 59, 59, 999));

    let eventStart: Date;
    let eventEnd: Date;

    // Rest of the function remains the same...
    if (start && end && !isSameDay(start, end)) {
      return { eventStart: start, eventEnd: end, isMultiDay: true };
    }

    if (!start && !end) {
      eventStart = dayStart;
      eventEnd = new Date(
        eventStart.getTime() + defaultEventDuration * 60 * 1000
      );
    } else if (!start) {
      eventEnd = new Date(Math.min(end!.getTime(), dayEnd.getTime()));
      if (eventEnd.getHours() === 0 && eventEnd.getMinutes() === 0) {
        eventStart = eventEnd;
        eventEnd = new Date(
          eventStart.getTime() + defaultEventDuration * 60 * 1000
        );
      } else {
        eventStart = new Date(
          Math.max(dayStart.getTime(), eventEnd.getTime() - 60 * 60 * 1000)
        );
      }
    } else if (!end) {
      eventStart = new Date(Math.max(start.getTime(), dayStart.getTime()));
      if (eventStart.getHours() === 0 && eventStart.getMinutes() === 0) {
        eventEnd = new Date(
          eventStart.getTime() + defaultEventDuration * 60 * 1000
        );
      } else {
        eventEnd = new Date(
          Math.min(dayEnd.getTime(), eventStart.getTime() + 60 * 60 * 1000)
        );
      }
    } else {
      eventStart = new Date(Math.max(start.getTime(), dayStart.getTime()));
      eventEnd = new Date(Math.min(end.getTime(), dayEnd.getTime()));
      if (
        eventStart.getHours() === 0 &&
        eventStart.getMinutes() === 0 &&
        eventEnd.getHours() === 0 &&
        eventEnd.getMinutes() === 0
      ) {
        eventEnd = new Date(
          eventStart.getTime() + defaultEventDuration * 60 * 1000
        );
      }
    }

    return { eventStart, eventEnd, isMultiDay: false };
  };

  const getEventStyle = (event: CombinedGeneralEvent): string => {
    const { isMultiDay } = getEventTimes(event);
    const eventColorValue = event.eventColor || "blue";

    if (isMultiDay) {
      return `relative ${eventColor(eventColorValue)} mb-1`;
    }

    return `absolute ${eventColor(
      eventColorValue
    )} left-[60px] right-[10px] overflow-hidden rounded-lg`;
  };

  const formatTime = (date: Date): string => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const calculateOverlaps = (
    events: CombinedGeneralEvent[]
  ): Map<string, OverlapData> => {
    const sortedEvents = [...events].sort((a, b) => {
      const aTask = a.originalTask || ({} as any);
      const bTask = b.originalTask || ({} as any);

      const aStartStr = (aTask.startDate || aTask.deadline) as
        | string
        | Date
        | undefined;
      const bStartStr = (bTask.startDate || bTask.deadline) as
        | string
        | Date
        | undefined;

      const aStart = aStartStr ? new Date(aStartStr) : new Date();
      const bStart = bStartStr ? new Date(bStartStr) : new Date();

      return aStart.getTime() - bStart.getTime();
    });

    const overlaps = new Map();

    for (let i = 0; i < sortedEvents.length; i++) {
      const event = sortedEvents[i];
      const { eventStart, eventEnd } = getEventTimes(event);
      let overlapCount = 0;
      let overlapIndex = 0;

      for (let j = 0; j < i; j++) {
        const otherEvent = sortedEvents[j];
        const { eventStart: otherStart, eventEnd: otherEnd } =
          getEventTimes(otherEvent);

        if (eventStart < otherEnd && eventEnd > otherStart) {
          overlapCount++;
          if (overlaps.get(otherEvent.id).index >= overlapIndex) {
            overlapIndex = overlaps.get(otherEvent.id).index + 1;
          }
        }
      }

      overlaps.set(event.id, {
        count: overlapCount,
        index: overlapIndex,
        totalOverlaps: overlapCount,
      });
    }

    // Update total overlaps
    for (const [id, data] of overlaps) {
      if (data.count > 0) {
        for (const [otherId, otherData] of overlaps) {
          if (otherId !== id && otherData.count > 0) {
            const event = sortedEvents.find((e) => e.id === id);
            const otherEvent = sortedEvents.find((e) => e.id === otherId);

            if (!event || !otherEvent) continue;

            const { eventStart, eventEnd } = getEventTimes(event);
            const { eventStart: otherStart, eventEnd: otherEnd } =
              getEventTimes(otherEvent);
            if (eventStart < otherEnd && eventEnd > otherStart) {
              data.totalOverlaps = Math.max(
                data.totalOverlaps,
                otherData.totalOverlaps
              );
            }
          }
        }
      }
    }

    return overlaps;
  };

  const renderEvent = (
    event: CombinedGeneralEvent,
    overlapData: OverlapData
  ) => {
    const style = getEventStyle(event);
    const { eventStart, eventEnd, isMultiDay } = getEventTimes(event);
    // Create a copy of the date to avoid modifying the original
    const currentDate = date ? new Date(date) : new Date();
    const dayStart = new Date(currentDate.setHours(0, 0, 0, 0));

    let topPosition, height, width, left;
    if (!isMultiDay) {
      const startMinutes =
        (eventStart.getTime() - dayStart.getTime()) / (1000 * 60);
      let durationMinutes =
        (eventEnd.getTime() - eventStart.getTime()) / (1000 * 60);
      // Ensure minimum duration of 30 minutes
      durationMinutes = Math.max(durationMinutes, 30);
      topPosition = `${(startMinutes / 60) * hourHeight}px`;
      height = `${(durationMinutes / 60) * hourHeight}px`;

      if (overlapData.count > 0) {
        const baseWidth = 90 / (overlapData.totalOverlaps + 1);
        width = `${baseWidth + 5}%`;
        left = `calc(60px + ${overlapData.index * baseWidth}%)`;
      }
    } else {
      height = "31px"; // Fixed height for multi-day events
    }

    const eventColorValue = event.eventColor || "blue";

    const leftContinuous = `before:content-[''] before:absolute before:top-0 before:w-0 before:h-0 before:border-solid before:left-[-9px] before:border-t-[15.5px] before:border-b-[16px] before:border-l-0 before:border-r-[10px] before:border-t-transparent before:border-b-transparent before:border-l-transparent ${beforeColor(
      eventColorValue
    )}`;
    const rightContinuous = `after:content-[''] after:absolute after:top-0 after:right-[-9px] after:w-0 after:h-0 after:border-solid after:border-t-[15.5px] after:border-b-[16.5px] after:border-l-[10px] after:border-r-0 after:border-t-transparent after:border-b-transparent ${afterColor(
      eventColorValue
    )}`;
    const leftEnd = `before:content-[''] before:absolute before:top-0 before:w-0 before:h-0 before:border-solid before:left-[-9px] before:border-b-[31.5px] before:border-r-[10px] ${beforeEndColor(
      eventColorValue
    )}`;
    const rightEnd = `after:content-[''] after:absolute after:top-0 after:right-[-9px] after:w-0 after:h-0 after:border-solid after:border-b-[31.5px] after:border-l-[10px] ${afterEndColor(
      eventColorValue
    )}`;

    let shapeClass = "";
    if (isMultiDay) {
      const currentDate = date || new Date();
      const isStartDay = isSameDay(eventStart, currentDate);
      const isEndDay = isSameDay(eventEnd, currentDate);

      if (isStartDay && isEndDay) {
        shapeClass = `${leftEnd} ${rightEnd}`;
      } else if (isStartDay) {
        shapeClass = `${leftEnd} ${rightContinuous}`;
      } else if (isEndDay) {
        shapeClass = `${leftContinuous} ${rightEnd}`;
      } else {
        shapeClass = `${leftContinuous} ${rightContinuous}`;
      }
    }

    const eventHeight = parseInt(height, 10);
    const isSmallHeight = eventHeight < 45;

    const inlineStyle = {
      top: isMultiDay ? "auto" : topPosition,
      height: height,
      ...(width && { width }),
      ...(left && { left }),
      ...(overlapData.count > 0 && { zIndex: overlapData.index + 1 }),
      ...(!isMultiDay && {
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: "rgb(229 231 235)",
      }),
    };

    return (
      <div
        key={event.id}
        className={`${style} ${shapeClass} p-1 flex flex-col justify-center ${isMultiDay ? "ml-[65px]" : "ml-4"}`}
        style={inlineStyle}
        onClick={() =>
          handleTaskClick(event.originalTask as CombinedGeneralEvent)
        }
      >
        {isSmallHeight ? (
          <div className="flex justify-start items-center overflow-hidden">
            <div className="font-bold text-sm truncate">{event.eventName}</div>
            {!isMultiDay && (
              <div className="text-xs whitespace-nowrap ml-1">
                {formatTime(eventStart)}
              </div>
            )}
          </div>
        ) : (
          <>
            <div className="font-bold text-sm truncate">{event.eventName}</div>
            {!isMultiDay && (
              <div className="text-xs">
                {formatTime(eventStart)} - {formatTime(eventEnd)}
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  const multiDayEvents = events.filter((event) => {
    const { eventStart, eventEnd, isMultiDay } = getEventTimes(event);
    if (!isMultiDay) return false;
    
    const currentDate = date ? new Date(date) : new Date();
    const currentDay = new Date(currentDate.setHours(0, 0, 0, 0));
    const startDay = new Date(eventStart);
    startDay.setHours(0, 0, 0, 0);
    const endDay = new Date(eventEnd);
    endDay.setHours(0, 0, 0, 0);
    
    // Show the event on all days it spans (not just first day)
    return currentDay >= startDay && currentDay <= endDay;
  });

  const singleDayEvents = events.filter((event) => {
    const { isMultiDay } = getEventTimes(event);
    return !isMultiDay;
  });

  const overlaps = calculateOverlaps(singleDayEvents);

  return (
    <>
      <div className="relative overflow-y-auto custom-scrollbar" 
      style={{height: "calc(100vh - 170px)"}}>
        <div className="pb-4 px-4 sticky top-0 right-0 left-0 z-20 bg-[#FAFAFA] border-b-2 dark:bg-gray-900">
          {multiDayEvents.map((event) =>
            renderEvent(event, { count: 0, index: 0, totalOverlaps: 0 })
          )}
        </div>
        <div className="relative" style={{ height: `${24 * hourHeight}px` }}>
          {[...Array(24)].map((_, i) => { 
            const hour12 = i % 12 || 12;
            const ampm = i < 12 ? "AM" : "PM";
            return (
              <div
                key={i}
                className="border-t border-gray-200 dark:border-gray-700 relative"
                style={{ height: `${hourHeight}px` }}
                onClick={(e) => {
                  if (!date) return;
                  
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickY = e.clientY - rect.top;
                  const minutes = Math.round((clickY / hourHeight) * 60);
                  // Round to nearest 30 minutes
                  const roundedMinutes = Math.round(minutes / 30) * 30;
                  
                  const clickedTime = new Date(date);
                  clickedTime.setHours(i, roundedMinutes, 0, 0);
                  
                  setClickedTime(clickedTime);
                  setIsModalOpen(true);
                }}
              >
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {`${hour12.toString().padStart(2, "0")}:00 ${ampm}`}
                </span>
              </div>
            );
          })}
          {singleDayEvents.map((event) =>
            renderEvent(
              event,
              event.id
                ? overlaps.get(event.id) || {
                    count: 0,
                    index: 0,
                    totalOverlaps: 0,
                  }
                : { count: 0, index: 0, totalOverlaps: 0 }
            )
          )}
        </div>
      </div>

      {isModalOpen && clickedTime && (
        <AddAppointmentModal
          modalOpen={isModalOpen}
          setModalOpen={setIsModalOpen}
          initialDate={date || undefined}
          initialTime={clickedTime || undefined}
          onAppointmentAdded={(newEvent) => {
            if (onAddEvent && clickedTime) {
              const endTime = new Date(clickedTime);
              endTime.setHours(endTime.getHours() + 1);
              onAddEvent(clickedTime, endTime);
            }
          }}
        />
      )}
    </>
  );
};

export default DailyViewEventRenderer;
