import React, { useEffect, useMemo } from "react";
import { format } from "date-fns";

import CalendarTasksPopup from "../partials/calendar/CalendarTasksPopup";
import TaskDetailModal from "../partials/tasks/TaskDetailModal";
import CalendarDailyView from "../partials/calendar/CalendarDailyView";
import EventsSidebar from "../partials/calendar/EventsSidebar";
import AddEventModal from "../partials/calendar/AddEventModal";
import AddAppointmentModal from "../partials/calendar/AddAppointmentModal";
import FloatingToggleButton from "../partials/calendar/FloatingToggleButton";
import EditScheduleModal from "../partials/calendar/EditScheduleModal";
import DeleteAppointmentModal from "../partials/calendar/DeleteAppointmentModal";
import DeleteEventModal from "../partials/calendar/DeleteEventModal";
import CalendarHeader from "../partials/calendar/CalendarHeader";
import CalendarFilters from "../partials/calendar/CalendarFilters";
import CalendarGrid from "../partials/calendar/CalendarGrid";

import {
  convertProjectsToEvents,
  convertMeetingsToEvents,
  convertTasksToEvents,
} from "../utils/calendarHelper";
import { useCalendarState } from "../hooks/calendarHooks/useCalendarState";
import { useCalendarEvents } from "../hooks/calendarHooks/useCalendarEvents";
import { useCalendarTasks } from "../hooks/calendarHooks/useCalendarTasks";
import useCalendarForm from "../hooks/calendarHooks/useCalendarForm";
import useCalendarUtils from "../hooks/calendarHooks/useCalendarUtils";
import {
  Account,
  CombinedGeneralEvent,
  ConvertedEvent,
  ClickedTask,
} from "@rofodio/types/calendar";
import showToast from "@rofodio/utils/show-toast";

// Define a Task type that can be used throughout the component
type Task = CombinedGeneralEvent & {
  isRecurringInstance?: boolean;
  occurrenceIndex?: number;
  recurrencePattern?: string | null;
  startDate?: string;
  deadline?: string | null;
  _id?: string;
};

interface CalendarProps {
  appointmentId?: string | null;
}

function Calendar({ appointmentId }: CalendarProps): React.ReactElement {
  const isSameDay = (date1: Date, date2: Date): boolean => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

  const {
    // Constants
    today,
    dayNames,

    // Modal States
    addEventModalOpen,
    setAddEventModalOpen,
    addAppointmentModalOpen,
    setAddAppointmentModalOpen,
    taskDetailsModalOpen,
    setTaskDetailsModalOpen,
    openEditModal,
    setOpenEditModal,
    deleteModalOpen,
    setDeleteModalOpen,
    deleteEventModalOpen,
    setDeleteEventModalOpen,
    openEditEventModal,
    setOpenEditEventModal,

    // Sidebar States
    rightSidebarOpen,
    setRightSidebarOpen,

    // Calendar View States
    currentDate,
    setCurrentDate,
    dailyView,
    setDailyView,
    dailyViewDate,
    setDailyViewDate,
    daysInMonth,
    setDaysInMonth,
    showProjects,
    setShowProjects,
    showMeetings,
    setShowMeetings,

    // Event and Task States
    events,
    setEvents,
    googleEvents,
    setGoogleEvents,
    appointments,
    setAppointments,
    userEvents,
    setUserEvents,
    dailyViewEvents,
    setDailyViewEvents,
    personalTasks,
    setPersonalTasks,
    teamTasks,
    setTeamTasks,
    projectTasks,
    setProjectTasks,
    workTasks,
    setWorkTasks,
    projects,
    setProjects,
    meetings,
    setMeetings,

    // Selection and Filter States
    selectedAccount,
    setSelectedAccount,
    accounts,
    setAccounts,
    activeFilter,
    setActiveFilter,
    refreshTrigger,
    setRefreshTrigger,
    appointmentToDelete,
    setAppointmentToDelete,
    eventToDelete,
    setEventToDelete,
    selectedEventForEdit,
    setSelectedEventForEdit,
    selectedAppointmentForEdit,
    setSelectedAppointmentForEdit,

    // Popup State
    popupState,
    setPopupState,

    // Selected Task State
    selectedTask,
    setSelectedTask,
  } = useCalendarState();

  const {
    listGoogleEvents,
    handleDeleteAppointment,
    handleDeleteEvent,
    getEventsForWeek,
    handleEventAdded,
  } = useCalendarEvents({
    currentDate,
    selectedAccount: selectedAccount || "",
    setGoogleEvents,
    events,
    googleEvents,
    appointments,
    userEvents,
    showProjects,
    projects,
    showMeetings,
    meetings,
    activeFilter,
    accounts,
    setAccounts,
    setAppointments,
    setRefreshTrigger,
  });

  const {
    //  fetchAllTaskTypes, refreshTasks, handleTaskClick,
    getAllMeetings } = useCalendarTasks(
      {
        // setPersonalTasks,
        // setTeamTasks,
        // setProjectTasks,
        // setWorkTasks,
        // setProjects,
        setMeetings,
        // personalTasks,
        // teamTasks,
        // projectTasks,
        // workTasks,
      }
    );

  const { fetchAppointments, fetchUserEvents } = useCalendarForm({
    setAppointments,
    setUserEvents,
    currentDate,
  });

  // Create a properly typed combinedEvents array with useMemo to prevent infinite updates
  const combinedEvents: CombinedGeneralEvent[] = useMemo(() => [
    ...events,
    ...googleEvents,
    ...appointments,
    ...userEvents,
    ...(showProjects ? convertProjectsToEvents(projects) : []),
    ...(showMeetings ? convertMeetingsToEvents(meetings) : []),
  ].filter((event) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "event") return event.type === "event";
    if (activeFilter === "google") return event.type === "google";
    if (activeFilter === "appointment") return event.type === "appointment";
    if (activeFilter === "todo")
      return (
        event.status === "To Do" ||
        event.status === "Pending" ||
        event.status === "pending"
      );
    if (activeFilter === "inprogress") return event.status === "In Progress";
    if (activeFilter === "inreview")
      return (
        event.status === "InReview" ||
        event.status === "In Review" ||
        event.status === "On Review"
      );
    if (activeFilter === "done")
      return (
        event.status === "Done" ||
        event.status === "completed" ||
        event.status === "Completed"
      );
    return true;
  }), [events, googleEvents, appointments, userEvents, showProjects, projects, meetings, showMeetings, activeFilter]);

  const [abortController, setAbortController] = React.useState<AbortController | null>(null);

  const handleMonthChange = (newDate: Date) => {
    // Cancel any pending requests
    if (abortController) {
      abortController.abort();
    }

    // Create new AbortController for new requests
    const controller = new AbortController();
    setAbortController(controller);
    const signal = controller.signal;

    // Update current date to trigger UI update
    setCurrentDate(newDate);

    try {
      // Trigger all fetch operations with abort signal
      // fetchAllTaskTypes(signal);
      // fetchAppointments(signal);
      // fetchUserEvents(signal);
      // if (selectedAccount) listGoogleEvents(signal);

      // Force refresh of all data
      // setRefreshTrigger(prev => prev + 1);
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Error fetching calendar data:', error);
      }
    }
  };

  const {
    isToday,
    getDays,
    goToPreviousMonth,
    goToNextMonth,
    handleDailyView,
    handleMoreClick,
    closePopup,
    handleAddEventClick,
  } = useCalendarUtils({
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
    onMonthChange: handleMonthChange,
  });

  useEffect(() => {
    // fetchAllTaskTypes();
    const storedAccounts = JSON.parse(
      localStorage.getItem("googleAccounts") || "[]"
    ) as Account[];
    setAccounts(storedAccounts);
    if (storedAccounts.length > 0 && !selectedAccount) {
      setSelectedAccount(storedAccounts[0].email);
    }
  }, []);

  useEffect(() => {
    const allTasks = [
      ...personalTasks,
      ...teamTasks,
      ...projectTasks,
      ...workTasks,
    ].filter((task) => !task.archived);

    const convertedEvents = convertTasksToEvents(allTasks);
    setEvents(convertedEvents as unknown as ConvertedEvent[]);
  }, [personalTasks, teamTasks, projectTasks, workTasks]);

  // Separate useEffect for daily view events
  // Handle new events and immediate updates
  useEffect(() => {
    if (dailyView && dailyViewDate) {
      const newEvents = combinedEvents.filter(event => {
        const eventDate = new Date(
          ('eventStart' in event && event.eventStart) ||
          ('startDate' in event && event.startDate) ||
          ''
        );
        return isSameDay(eventDate, dailyViewDate);
      });

      // For multi-day events that span the current day
      const multiDayEvents = combinedEvents.filter(event => {
        const eventStart = new Date(
          ('eventStart' in event && event.eventStart) ||
          ('startDate' in event && event.startDate) ||
          ''
        );
        const eventEnd = new Date(
          ('deadline' in event && event.deadline) ||
          ('eventEnd' in event && event.eventEnd) ||
          eventStart
        );

        const currentDay = new Date(dailyViewDate);
        currentDay.setHours(0, 0, 0, 0);

        const startDay = new Date(eventStart);
        startDay.setHours(0, 0, 0, 0);

        const endDay = new Date(eventEnd);
        endDay.setHours(0, 0, 0, 0);

        return currentDay > startDay && currentDay <= endDay;
      });

      // Combine both sets of events, removing duplicates
      const allEvents = [...new Set([...newEvents, ...multiDayEvents])];
      setDailyViewEvents(allEvents);
    }
  }, [combinedEvents, dailyView, dailyViewDate]);

  useEffect(() => {
    fetchAppointments();
    fetchUserEvents();
    getAllMeetings()
  }, [refreshTrigger]);

  useEffect(() => {
    if (selectedAccount && currentDate) {
      listGoogleEvents();
    }
  }, [selectedAccount, currentDate]);

  useEffect(() => {
    getDays();
    if (selectedAccount) listGoogleEvents();
  }, [currentDate]);

  // Handle opening modal when appointmentId is provided
  useEffect(() => {
    if (appointmentId && combinedEvents.length > 0) {

      // Find the appointment in combinedEvents
      const appointment = combinedEvents.find(
        (event) => event.id === appointmentId || event._id === appointmentId
      );


      if (appointment) {
        // Mimic the same structure as CalendarEvent onClick
        // Pass originalTask with specificDate like the calendar does
        const clickedTask = {
          ...appointment.originalTask,
          specificDate: appointment.eventStart ? new Date(appointment.eventStart) : new Date(),
        } as ClickedTask;

        onTaskClick(clickedTask);
      } else {
        showToast("Appointment not found", "error");
      }
    }
  }, [appointmentId, combinedEvents]);

  //   useEffect(() => {
  //     if (dailyView === false) setRightSidebarOpen(true);
  //   }, [dailyView]);

  const onTaskClick = async (task: ClickedTask) => {
    // const updatedTask = await handleTaskClick(task as CombinedGeneralEvent);
    const updatedTask = task as Task
    // For recurring instance events, we need to calculate the correct date
    if (
      "isRecurringInstance" in updatedTask &&
      updatedTask.isRecurringInstance &&
      "occurrenceIndex" in task &&
      task.occurrenceIndex !== undefined
    ) {
      try {
        // Parse the recurrence pattern to get the start date
        const recurrencePattern = updatedTask.recurrencePattern || "";
        let dtstart: Date | null = null;

        if (recurrencePattern) {
          const dtstartMatch = recurrencePattern.match(
            /DTSTART:(\d{8}T\d{6}Z)/
          );
          if (dtstartMatch && dtstartMatch[1]) {
            const dtStartStr = dtstartMatch[1];
            // Parse the DTSTART value (format: YYYYMMDDTHHMMSSZ)
            const year = parseInt(dtStartStr.substr(0, 4));
            const month = parseInt(dtStartStr.substr(4, 2)) - 1; // Month is 0-based in JavaScript
            const day = parseInt(dtStartStr.substr(6, 2));
            const hour = parseInt(dtStartStr.substr(9, 2));
            const minute = parseInt(dtStartStr.substr(11, 2));
            const second = parseInt(dtStartStr.substr(13, 2));

            dtstart = new Date(
              Date.UTC(year, month, day, hour, minute, second)
            );
          }
        }

        if (dtstart) {
          // Calculate the day for this occurrence based on the interval
          // For daily recurrence with INTERVAL=1, add occurrenceIndex days
          const rruleMatch = recurrencePattern.match(
            /FREQ=(\w+);INTERVAL=(\d+)/i
          );
          if (rruleMatch) {
            const freq = rruleMatch[1];
            const interval = parseInt(rruleMatch[2]);

            // Create a new date for this occurrence
            const occurrenceDate = new Date(dtstart);

            if (freq === "DAILY") {
              occurrenceDate.setUTCDate(
                occurrenceDate.getUTCDate() + task.occurrenceIndex * interval
              );
            } else if (freq === "WEEKLY") {
              occurrenceDate.setUTCDate(
                occurrenceDate.getUTCDate() +
                task.occurrenceIndex * 7 * interval
              );
            } else if (freq === "MONTHLY") {
              occurrenceDate.setUTCMonth(
                occurrenceDate.getUTCMonth() + task.occurrenceIndex * interval
              );
            }

            // Get original durations to preserve
            const originalStart = updatedTask.startDate
              ? new Date(updatedTask.startDate)
              : new Date();
            const originalEnd = updatedTask.deadline
              ? new Date(updatedTask.deadline)
              : null;
            const durationMs = originalEnd
              ? originalEnd.getTime() - originalStart.getTime()
              : 0;

            // Update occurrence start time (keeping original hours/minutes)
            occurrenceDate.setUTCHours(
              originalStart.getUTCHours(),
              originalStart.getUTCMinutes(),
              originalStart.getUTCSeconds()
            );

            // Update the task dates
            updatedTask.startDate = occurrenceDate.toISOString();

            if (originalEnd) {
              const occurrenceEnd = new Date(
                occurrenceDate.getTime() + durationMs
              );
              updatedTask.deadline = occurrenceEnd.toISOString();
            }
          }
        }
      } catch (error) {
        showToast(
          "Error calculating occurrence date. Please try again.", "error");
      }
    }

    // Use type assertion to handle the task update
    setSelectedTask(updatedTask as Task);
    setTaskDetailsModalOpen(true);
  };

  const weekStarts = daysInMonth.filter((date: Date) => date.getDay() === 0);

  return (
    <main className="grow dark:bg-gray-900">
      {!dailyView && (
        <div
          id="calendar-main-parent-comp"
          className={`px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto ${rightSidebarOpen ? "right-sidebar-open" : "right-sidebar-closed"}`}
        >
          <CalendarHeader
            currentDate={currentDate}
            goToPreviousMonth={goToPreviousMonth}
            goToNextMonth={goToNextMonth}
          />

          {/* Filters and view buttons */}
          <CalendarFilters
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
            accounts={accounts}
            selectedAccount={selectedAccount}
            setSelectedAccount={setSelectedAccount}
            onAddEventClick={handleAddEventClick}
            onAddAppointmentClick={() => setAddAppointmentModalOpen(true)}
            showProjects={showProjects}
            setShowProjects={setShowProjects}
            showMeetings={showMeetings}
            setShowMeetings={setShowMeetings}
          />

          <CalendarGrid
            dayNames={dayNames}
            weekStarts={weekStarts}
            currentDate={currentDate}
            getEventsForWeek={getEventsForWeek}
            handleDailyView={handleDailyView}
            handleMoreClick={handleMoreClick}
            isToday={isToday}
            handleTaskClick={onTaskClick}
          />
        </div>
      )}

      {dailyView && (
        <CalendarDailyView
          setDailyView={setDailyView}
          date={dailyViewDate as Date}
          //   setDate={setDailyViewDate}
          events={dailyViewEvents}
          handleTaskClick={onTaskClick}
          rightSidebarOpen={rightSidebarOpen}
          onAddEvent={() => {
            setRefreshTrigger(prev => prev + 1);
            // Force update daily view events
            const filteredEvents = combinedEvents.filter(event => {
              const eventStart = new Date(event.eventStart || event.startDate || '');
              const eventEnd = new Date(event.deadline || event.eventEnd || eventStart);

              // Show event if current day is between start and end dates (inclusive)
              const currentDay = dailyViewDate as Date;
              currentDay.setHours(0, 0, 0, 0);

              const startDay = new Date(eventStart);
              startDay.setHours(0, 0, 0, 0);

              const endDay = new Date(eventEnd);
              endDay.setHours(0, 0, 0, 0);

              return currentDay >= startDay && currentDay <= endDay;
            });
            setDailyViewEvents(filteredEvents);
          }}
        />
      )}

      <FloatingToggleButton
        isOpen={rightSidebarOpen}
        onClick={() => setRightSidebarOpen(!rightSidebarOpen)}
      />

      <div
        className={`fixed right-[0] top-[64px] h-[calc(100vh-64px)] w-[340px] z-20 transform transition-transform duration-300 ease-in-out ${rightSidebarOpen ? "translate-x-0" : "translate-x-full"
          }`}
      >
        <EventsSidebar
          isOpen={rightSidebarOpen}
          setIsOpen={setRightSidebarOpen}
          googleEvents={googleEvents}
          refreshTrigger={refreshTrigger}
          setSelectedAppointmentForEdit={setSelectedAppointmentForEdit}
          setOpenEditModal={setOpenEditModal}
          setDeleteModalOpen={setDeleteModalOpen}
          setAppointmentToDelete={setAppointmentToDelete}
          setSelectedEventForEdit={setSelectedEventForEdit}
          setOpenEditEventModal={setOpenEditEventModal}
          setDeleteEventModalOpen={setDeleteEventModalOpen}
          setEventToDelete={setEventToDelete}
        />
      </div>

      {/* modals  */}
      <AddEventModal
        modalOpen={addEventModalOpen}
        setModalOpen={setAddEventModalOpen}
        onEventAdded={handleEventAdded}
      />

      <AddAppointmentModal
        modalOpen={addAppointmentModalOpen}
        setModalOpen={setAddAppointmentModalOpen}
        onAppointmentAdded={() => {
          setRefreshTrigger((prev) => prev + 1);
        }}
      />

      {popupState.isOpen && (
        <CalendarTasksPopup
          tasks={popupState.tasks}
          date={popupState.date}
          onClose={closePopup}
          position={popupState.position}
          handleTaskClick={onTaskClick}
        />
      )}

      {selectedTask && (
        <TaskDetailModal
          modalOpen={taskDetailsModalOpen}
          setModalOpen={setTaskDetailsModalOpen}
          task={selectedTask}
          setSelectedTask={setSelectedTask as any}
          // onTaskUpdate={refreshTasks}
          setOpenEditModal={setOpenEditModal}
          setSelectedAppointmentForEdit={setSelectedAppointmentForEdit}
          setAppointmentToDelete={setAppointmentToDelete}
          setDeleteModalOpen={setDeleteModalOpen}
          setSelectedEventForEdit={setSelectedEventForEdit}
          setOpenEditEventModal={setOpenEditEventModal}
          setEventToDelete={setEventToDelete}
          setDeleteEventModalOpen={setDeleteEventModalOpen}
        />
      )}

      <EditScheduleModal
        modalOpen={openEditModal}
        setModalOpen={setOpenEditModal}
        scheduleData={selectedAppointmentForEdit as any}
        onScheduleUpdated={() => {
          setRefreshTrigger((prev) => prev + 1);
          setSelectedAppointmentForEdit(null);
          setOpenEditModal(false);
        }}
        type="appointment"
      />

      <EditScheduleModal
        modalOpen={openEditEventModal}
        setModalOpen={setOpenEditEventModal}
        scheduleData={selectedEventForEdit as any}
        onScheduleUpdated={() => {
          setRefreshTrigger((prev) => prev + 1);
          setSelectedEventForEdit(null);
          setOpenEditEventModal(false);
        }}
        type="event"
      />

      {appointmentToDelete && (
        <DeleteAppointmentModal
          modalOpen={deleteModalOpen}
          setModalOpen={setDeleteModalOpen}
          handleDelete={async () => {
            const success = await handleDeleteAppointment(
              appointmentToDelete.id || appointmentToDelete._id || ""
            );
            if (success) {
              setDeleteModalOpen(false);
              setAppointmentToDelete(null);
            }
          }}
          appointmentTitle={appointmentToDelete.title}
        />
      )}

      {eventToDelete && (
        <DeleteEventModal
          modalOpen={deleteEventModalOpen}
          setModalOpen={setDeleteEventModalOpen}
          handleDelete={async (deleteOption?: string) => {
            const success = await handleDeleteEvent(
              eventToDelete,
              deleteOption
            );
            if (success) {
              setDeleteEventModalOpen(false);
              setEventToDelete(null);
            }
          }}
          eventTitle={eventToDelete.title}
          eventToDelete={eventToDelete}
        />
      )}
    </main>
  );
}

export default Calendar;
