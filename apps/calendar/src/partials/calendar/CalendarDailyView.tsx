import React, { useEffect } from "react";
import DailyViewEventRenderer from "./DailyViewEventRenderer";
import { ClickedTask, CombinedGeneralEvent } from "@rofodio/types/calendar";

interface CalendarDailyViewProps {
  setDailyView: (value: boolean) => void;
  date: Date | null;
//   setDate: (date: Date) => void;
  events: CombinedGeneralEvent[];
  handleTaskClick: (event: ClickedTask) => void;
  rightSidebarOpen: boolean;
  onAddEvent?: () => void;
}

function CalendarDailyView({
  setDailyView,
  date,
//   setDate,
  events,
  handleTaskClick,
  rightSidebarOpen,
  onAddEvent,
}: CalendarDailyViewProps) {
  const formatDate = (date: Date | null) => {
    if (!date) return "";
    const options: Intl.DateTimeFormatOptions = {
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    return new Date(date).toLocaleDateString(undefined, options);
  };

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">{formatDate(date)}</h2>

        <div className="flex items-center gap-2">
            {/* //! new feat not working for now */}
          {/* <button
            className="btn px-2.5 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300"
            onClick={() =>
              date && setDate(new Date(date.setDate(date.getDate() - 1)))
            }
          >
            <svg
              className="fill-current text-gray-400 dark:text-gray-500"
              width="16"
              height="16"
              viewBox="0 0 16 16"
            >
              <path d="M9.4 13.4l1.4-1.4-4-4 4-4-1.4-1.4L4 8z"></path>
            </svg>
          </button>
          <button
            className="btn px-2.5 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300"
            onClick={() =>
              date && setDate(new Date(date.setDate(date.getDate() + 1)))
            }
          >
            <svg
              className="fill-current text-gray-400 dark:text-gray-500"
              width="16"
              height="16"
              viewBox="0 0 16 16"
            >
              <path d="M6.6 13.4L5.2 12l4-4-4-4 1.4-1.4L12 8z"></path>
            </svg>
          </button> */}
          <button
            className={`btn px-2.5 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 text-gray-500 hover:text-gray-600 dark:text-gray-400 dark:hover:text-gray-300 ${rightSidebarOpen ? "mr-[390px]" : "mr-[70px]"}`}
            onClick={() => setDailyView(false)}
          >
            <svg
              className="fill-current mr-2 text-gray-400 dark:text-gray-500"
              width="16"
              height="16"
              viewBox="0 0 16 16"
            >
              <path d="M9.4 13.4l1.4-1.4-4-4 4-4-1.4-1.4L4 8z"></path>
            </svg>
            <span className="">Back to Calendar</span>
          </button>
        </div>
      </div>
      <DailyViewEventRenderer
        events={events}
        date={date}
        handleTaskClick={handleTaskClick}
        onAddEvent={onAddEvent}
      />
    </div>
  );
}

export default CalendarDailyView;
