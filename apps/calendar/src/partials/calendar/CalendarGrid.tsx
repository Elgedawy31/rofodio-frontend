// CalendarGrid.tsx
import React from "react";
import CalendarWeek from "./CalendarWeek";
import { ClickedTask, CombinedGeneralEvent } from "@rofodio/types/calendar";

interface CalendarGridProps {
  dayNames: string[];
  weekStarts: Date[];
  currentDate: Date;
  handleDailyView: (date: Date) => void;
  handleMoreClick: (
    date: Date,
    tasks: CombinedGeneralEvent[],
    event: React.MouseEvent<HTMLButtonElement>
  ) => void;
  getEventsForWeek: (weekStart: Date) => CombinedGeneralEvent[];
  isToday: (date: Date) => boolean;
  handleTaskClick: (task: ClickedTask) => void;
}

const CalendarGrid: React.FC<CalendarGridProps> = ({
  dayNames,
  weekStarts,
  currentDate,
  handleDailyView,
  handleMoreClick,
  getEventsForWeek,
  isToday,
  handleTaskClick,
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow overflow-hidden">
      <div className="grid grid-cols-7 gap-px border-b border-gray-200 dark:border-gray-700/60">
        {dayNames.map((day) => (
          <div className="px-1 py-3" key={day}>
            <div className="text-gray-500 text-sm font-medium text-center lg:hidden">
              {day.substring(0, 3)}
            </div>
            <div className="text-gray-500 dark:text-gray-400 text-sm font-medium text-center hidden lg:block">
              {day}
            </div>
          </div>
        ))}
      </div>

      {weekStarts.map((weekStart) => (
        <CalendarWeek
          key={weekStart.toISOString()}
          weekStart={weekStart}
          weekEvents={getEventsForWeek(weekStart)}
          currentDate={currentDate}
          handleDailyView={handleDailyView}
          handleMoreClick={handleMoreClick}
          isToday={isToday}
          handleTaskClick={handleTaskClick}
        />
      ))}
    </div>
  );
};

export default CalendarGrid;
