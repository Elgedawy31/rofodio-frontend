import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Event, GoogleEvent } from '@rofodio/types/dashboard';



interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
}

interface DashboardCalendarProps {
  events?: Event[];
  appointments?: Event[];
  googleEvents?: GoogleEvent[];
  listGoogleEvents?: (date: Date) => void;
}

const DashboardCalendar: React.FC<DashboardCalendarProps> = ({
  events = [],
  appointments = [],
  googleEvents = [],
  listGoogleEvents
}) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [daysInMonth, setDaysInMonth] = useState<CalendarDay[]>([]);
  const [tooltipDay, setTooltipDay] = useState<number | null>(null);
  const navigate = useNavigate();
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  useEffect(() => {
    generateCalendarDays();
  }, [currentDate]);

  useEffect(() => {
    if (listGoogleEvents) {
      listGoogleEvents(currentDate);
    }
  }, [currentDate, listGoogleEvents]);

  const generateCalendarDays = (): void => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const daysInMonthCount = lastDayOfMonth.getDate();
    const daysArray: CalendarDay[] = [];

    // Add previous month's days
    const firstDayOfWeek = firstDayOfMonth.getDay();
    const prevMonth = new Date(year, month - 1);
    const prevMonthDays = new Date(year, month, 0).getDate();

    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      daysArray.push({
        date: new Date(prevMonth.getFullYear(), prevMonth.getMonth(), prevMonthDays - i),
        isCurrentMonth: false
      });
    }

    // Current month's days
    for (let i = 1; i <= daysInMonthCount; i++) {
      daysArray.push({
        date: new Date(year, month, i),
        isCurrentMonth: true
      });
    }

    // Add next month's days
    const remainingDays = 42 - daysArray.length; // Always show 6 weeks
    for (let i = 1; i <= remainingDays; i++) {
      daysArray.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false
      });
    }

    setDaysInMonth(daysArray);
  };

  const getEventsForDay = (date: Date | null): Event[] => {
    if (!date) return [];

    const normalizedDate = new Date(date);
    normalizedDate.setHours(0, 0, 0, 0);

    const allEvents: Event[] = [
      ...(Array.isArray(events) ? events : []),
      ...(Array.isArray(appointments) ? appointments : []),
      ...(Array.isArray(googleEvents) ? googleEvents.map(event => ({
        // Map Google event format to match other events
        startDate: event.eventStart,
        deadline: event.eventEnd,
        title: event.eventName,
        type: 'google'
      })) : [])
    ];

    return allEvents.filter(event => {
      const startDate = event.startDate ? new Date(event.startDate) : null;
      const deadline = event.deadline ? new Date(event.deadline) : null;

      if (startDate) startDate.setHours(0, 0, 0, 0);
      if (deadline) deadline.setHours(0, 0, 0, 0);

      if (startDate && deadline) {
        return normalizedDate >= startDate && normalizedDate <= deadline;
      } else if (startDate) {
        return normalizedDate.getTime() === startDate.getTime();
      } else if (deadline) {
        return normalizedDate.getTime() === deadline.getTime();
      }
      return false;
    });
  };

  const isToday = (date: Date | null): boolean => {
    if (!date) return false;
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };


  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
              }}
              onDoubleClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            >
              <ChevronLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
              }}
              onDoubleClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
            >
              <ChevronRight className="h-5 w-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>
      </div>
      <div className="p-4">
        <div className="grid grid-cols-7 mb-2">
          {dayNames.map(day => (
            <div key={day} className="text-sm font-medium text-gray-500 dark:text-gray-400 text-center py-2">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-px bg-gray-200 dark:bg-gray-700 rounded-lg">
          {daysInMonth.map((day, i) => {
            const dayEvents = getEventsForDay(day.date);
            const eventsCount = dayEvents.length;
            return (
              <div
                key={i}
                onClick={() => {
                  console.log(`Clicked on day: ${day.date.toDateString()}`);
                  navigate('/calendar');
                }}
                onMouseEnter={() => setTooltipDay(i)}
                onMouseLeave={() => setTooltipDay(null)}
                className={`
                relative h-14 p-1 transition-all duration-200 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer
                ${day.isCurrentMonth
                    ? 'bg-white dark:bg-gray-800'
                    : 'bg-gray-50 dashboard-calendar-dark-bg dark:bg-gray-900 text-gray-400 dark:text-gray-600'}
              `}
              >
                {eventsCount > 0 && tooltipDay === i && (
                  <div
                    className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-2 py-1 rounded text-xs whitespace-nowrap pointer-events-none"
                    style={{ zIndex: 9999 }}
                  >
                    {eventsCount} event{eventsCount !== 1 ? 's' : ''} on this day
                  </div>
                )}
                <div className="relative h-full w-full flex items-center justify-center">
                  <span className={`
                  text-sm font-medium w-8 h-8 flex items-center justify-center rounded-full
                  ${isToday(day.date)
                      ? 'bg-primary-500 text-white'
                      : ''}
                `}>
                    {day.date.getDate()}
                  </span>
                </div>
                {eventsCount > 0 && (
                  <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 flex space-x-1">
                    {[...Array(Math.min(eventsCount, 3))].map((_, index) => (
                      <div
                        key={index}
                        className="h-1.5 w-1.5 rounded-full bg-primary-500"
                      />
                    ))}
                    {eventsCount > 3 && (
                      <div className="h-1.5 w-1.5 rounded-full bg-primary-500 opacity-50" />
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default DashboardCalendar;
