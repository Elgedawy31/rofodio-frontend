import { useNavigate } from "react-router-dom";
import {
  Account,
  CombinedGeneralEvent,
  PopupState,
} from "@rofodio/types/calendar";
import { useEffect } from "react";

interface useCalendarUtilsProps {
  accounts: Account[];
  currentDate: Date;
  today: Date;
  setCurrentDate: React.Dispatch<React.SetStateAction<Date>>;
  setDaysInMonth: React.Dispatch<React.SetStateAction<Date[]>>;
  setDailyViewEvents: React.Dispatch<
    React.SetStateAction<CombinedGeneralEvent[]>
  >;
  setDailyViewDate: React.Dispatch<React.SetStateAction<Date | null>>;
  setDailyView: React.Dispatch<React.SetStateAction<boolean>>;
  setRightSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setAddEventModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setPopupState: React.Dispatch<React.SetStateAction<PopupState>>;
  combinedEvents: CombinedGeneralEvent[];
  onMonthChange?: (newDate: Date) => void;
}
const useCalendarUtils = ({
  today,
  currentDate,
  setCurrentDate,
  setDaysInMonth,
  combinedEvents,
  setDailyViewEvents,
  setDailyViewDate,
  setDailyView,
  setRightSidebarOpen,
  accounts,
  setAddEventModalOpen,
  setPopupState,
  onMonthChange,
}: useCalendarUtilsProps) => {
  const navigate = useNavigate();
  const isToday = (date: Date): boolean => {
    return today.toDateString() === date.toDateString();
  };

  const getDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const daysInMonth = lastDayOfMonth.getDate();
    const daysArray = [];
    const firstDayOfWeek = firstDayOfMonth.getDay();

    if (firstDayOfWeek !== 0) {
      const previousMonthLastDay = new Date(year, month, 0).getDate();
      for (let i = firstDayOfWeek - 1; i >= 0; i--) {
        daysArray.push(new Date(year, month - 1, previousMonthLastDay - i));
      }
    }

    for (let i = 1; i <= daysInMonth; i++) {
      daysArray.push(new Date(year, month, i));
    }

    const lastDayOfWeek = lastDayOfMonth.getDay();
    if (lastDayOfWeek !== 6) {
      for (let i = 1; i <= 6 - lastDayOfWeek; i++) {
        daysArray.push(new Date(year, month + 1, i));
      }
    }

    setDaysInMonth(daysArray);
  };

  const goToPreviousMonth = () => {
    setCurrentDate((prevDate) => {
      const newDate = new Date(
        prevDate.getFullYear(),
        prevDate.getMonth() - 1,
        1
      );
      if (onMonthChange) onMonthChange(newDate);
      return newDate;
    });
  };

  const goToNextMonth = () => {
    setCurrentDate((prevDate) => {
      const newDate = new Date(
        prevDate.getFullYear(),
        prevDate.getMonth() + 1,
        1
      );
      if (onMonthChange) onMonthChange(newDate);
      return newDate;
    });
  };

  const handleDailyView = (date: Date): void => {
    setRightSidebarOpen(false);
    const eventsForDay = combinedEvents.filter((event) => {
      const start = event.eventStart ? new Date(event.eventStart) : null;
      const end = event.eventEnd ? new Date(event.eventEnd) : null;
      const currentDate = new Date(date);
      currentDate.setHours(0, 0, 0, 0);

      return (
        (start && start.toDateString() === currentDate.toDateString()) ||
        (end && end.toDateString() === currentDate.toDateString()) ||
        (start && end && start <= currentDate && end >= currentDate)
      );
    });

    setDailyViewEvents(eventsForDay);
    setDailyViewDate(date);
    setDailyView(true);
  };

  const handleMoreClick = (
    date: Date,
    tasks: CombinedGeneralEvent[],
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    const rect = (event.target as HTMLButtonElement).getBoundingClientRect();
    const dayOfWeek = date.getDay();

    // Base position
    let leftPosition = rect.left + window.scrollX - rect.width / 2;
    const topPosition = rect.top + window.scrollY;

    // Adjust horizontal position based on day of week
    if (dayOfWeek === 6) {
      // Saturday
      // Move popup more to the left to avoid sidebar overlap
      leftPosition -= 220;
    } else if (dayOfWeek === 0) {
      // Sunday
      // Move popup slightly to the right
      leftPosition += 0;
    }

    // Set popup state with calculated position
    setPopupState({
      isOpen: true,
      date,
      tasks,
      position: { top: topPosition, left: leftPosition },
    });
  };

  const closePopup = () => {
    setPopupState({ isOpen: false, date: null, tasks: [], position: {} });
  };

  const handleAddEventClick = () => {
    if (accounts.length === 0) {
      navigate("/teamApp/profile");
    } else {
      setAddEventModalOpen(true);
    }
  };

  // Run getDays whenever currentDate changes
  useEffect(() => {
    getDays();
  }, [currentDate]);

  return {
    isToday,
    getDays,
    goToPreviousMonth,
    goToNextMonth,
    handleDailyView,
    handleMoreClick,
    closePopup,
    handleAddEventClick,
  };
};

export default useCalendarUtils;
