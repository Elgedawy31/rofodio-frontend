import { useEffect, useRef } from "react";
import {
  afterColor,
  afterEndColor,
  beforeColor,
  beforeEndColor,
  eventColor,
} from "../../utils/calendarHelper";
import { ClickedTask, CombinedGeneralEvent } from "@rofodio/types/calendar";

interface CalendarTasksPopupProps {
  tasks: CombinedGeneralEvent[];
  date: Date | null;
  onClose: () => void;
  position: { top?: number; left?: number };
  handleTaskClick: (task: ClickedTask) => Promise<void>;
}
const CalendarTasksPopup = ({
  tasks,
  date,
  onClose,
  position,
  handleTaskClick,
}: CalendarTasksPopupProps) => {
  const popupRef = useRef<HTMLDivElement>(null);
  const isSunday = date?.getDay() === 0;
  const isSaturday = date?.getDay() === 6;

  useEffect(() => {
    // Detect clicks outside the popup
    function handleClickOutside(event: MouseEvent) {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target as Node)
      ) {
        onClose(); // Close popup if click is outside
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [popupRef, onClose]);

  return (
    <div
      className={`absolute z-10 bg-white dark:bg-gray-800 shadow-xl rounded-lg p-4 w-44`}
      ref={popupRef}
      style={{
        top: position.top,
        left: position.left,
        transform: `translateY(-70%) translateX(-50%) ${
          isSunday ? "translateX(50%)" : "translateX(50%)"
        } ${isSaturday ? "translateX(-60%)" : ""} `,
      }}
    >
      <div className="flex flex-col items-center relative mb-2">
        <h3 className="text-xs">
          {date?.toLocaleString("en-US", { weekday: "short" })}
        </h3>
        <h3 className="font-semibold text-2xl mb-1 mt-1  ">
          {date?.getDate()}
        </h3>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 text-xl bg-gray-100 dark:bg-gray-500 dark:text-gray-200 w-8 h-8 rounded-full absolute right-0 text-center"
        >
          ×
        </button>
      </div>

      {tasks.map((task) => {
        const start = task.eventStart ? new Date(task.eventStart) : null;
        const end = task.eventEnd ? new Date(task.eventEnd) : null;
        const isFirstDay =
          start && date?.toDateString() === start.toDateString();
        const isLastDay = end && date?.toDateString() === end.toDateString();

        const leftContinuous = `before:content-[''] before:absolute before:top-0 before:w-0 before:h-0 before:border-solid before:left-[-9px] before:border-t-[12px] before:border-b-[13px] before:border-l-0 before:border-r-[10px] before:border-t-transparent before:border-b-transparent  before:border-l-transparent  ${beforeColor(
          task.eventColor || ""
        )}`;
        const rightContinuous = `after:content-[''] after:absolute after:top-0 after:right-[-9px] after:w-0 after:h-0 after:border-solid after:border-t-[12.5px] after:border-b-[12.5px] after:border-l-[10px] after:border-r-0 after:border-t-transparent after:border-b-transparent ${afterColor(
          task.eventColor || ""
        )}`;
        const leftEnd = `before:content-[''] before:absolute before:top-0 before:w-0 before:h-0 before:border-solid before:left-[-9px] before:border-b-[24px] before:border-r-[10px]  ${beforeEndColor(
          task.eventColor || ""
        )}`;
        const rightEnd = `after:content-[''] after:absolute after:top-0 after:right-[-9px] after:w-0 after:h-0 after:border-solid after:border-b-[24px] after:border-l-[10px]  ${afterEndColor(
          task.eventColor || ""
        )}`;

        let shapeClass = `${leftContinuous} ${rightContinuous}`;

        if (start && !end) {
          shapeClass = `${leftEnd} ${rightEnd}`;
        } else if (!start && end) {
          shapeClass = `${leftEnd} ${rightEnd}`;
        } else if (isFirstDay && isLastDay) {
          shapeClass = `${leftEnd} ${rightEnd}`;
        } else if (isFirstDay) {
          shapeClass = `${rightContinuous} ${leftEnd}`;
        } else if (isLastDay) {
          shapeClass = `${leftContinuous} ${rightEnd}`;
        }

        const truncateText = (text: string, maxLength: number) => {
          if (!text) {
            return "(No title)";
          } else if (text.length > maxLength) {
            return text.slice(0, maxLength) + "...";
          }
          return text;
        };

        return (
          <div
            key={task.id}
            className={`flex items-center  mb-1 cursor-pointer`}
            onClick={(e) => {
              e.stopPropagation();
              handleTaskClick({
                ...task.originalTask,
                specificDate: start ? new Date(start) : date,
              } as ClickedTask);
            }}
          >
            <span
              className={`relative text-sm ${eventColor(
                task.eventColor || ""
              )} h-6 text-white px-2 w-full ${shapeClass}`}
            >
              <span className="overflow-hidden whitespace-nowrap">
                {truncateText(task.eventName || "", 18)}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
};

export default CalendarTasksPopup;
