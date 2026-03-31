import { useEffect, useState } from "react";
import {
  Account,
  ConvertedAppointment,
  ConvertedEvent,
  ConvertedGoogleEvent,
  PopupState,
  CombinedGeneralEvent,
  FetchedAppointment,
  FetchedEvent,
  CalendarProject,
  ScheduledMeetingForCal,
} from "@rofodio/types/calendar";
import { Task } from "@rofodio/types/tasksKanban";

export const useCalendarState = () => {
  const today = new Date();
  const dayNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  // Modal States
  const [addEventModalOpen, setAddEventModalOpen] = useState<boolean>(false);
  const [addAppointmentModalOpen, setAddAppointmentModalOpen] =
    useState<boolean>(false);
  const [taskDetailsModalOpen, setTaskDetailsModalOpen] =
    useState<boolean>(false);
  const [openEditModal, setOpenEditModal] = useState<boolean>(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState<boolean>(false);
  const [deleteEventModalOpen, setDeleteEventModalOpen] =
    useState<boolean>(false);
  const [openEditEventModal, setOpenEditEventModal] = useState<boolean>(false);

  // Sidebar States
  const [rightSidebarOpen, setRightSidebarOpen] = useState<boolean>(false);

  // Calendar View States
  const [currentDate, setCurrentDate] = useState<Date>(today);
  const [dailyView, setDailyView] = useState<boolean>(false);
  const [dailyViewDate, setDailyViewDate] = useState<Date | null>(null);
  const [daysInMonth, setDaysInMonth] = useState<Date[]>([]);
  const [showProjects, setShowProjects] = useState<boolean>(true);
  const [showMeetings, setShowMeetings] = useState<boolean>(true);

  // Event and Task States
  const [events, setEvents] = useState<ConvertedEvent[]>([]);
  const [googleEvents, setGoogleEvents] = useState<ConvertedGoogleEvent[]>([]);
  const [appointments, setAppointments] = useState<ConvertedAppointment[]>([]);
  const [userEvents, setUserEvents] = useState<ConvertedEvent[]>([]);
  const [dailyViewEvents, setDailyViewEvents] = useState<
    CombinedGeneralEvent[]
  >([]);
  const [personalTasks, setPersonalTasks] = useState<Task[]>([]);
  const [teamTasks, setTeamTasks] = useState<Task[]>([]);
  const [projectTasks, setProjectTasks] = useState<Task[]>([]);
  const [workTasks, setWorkTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<CalendarProject[]>([]);
  const [meetings, setMeetings] = useState<ScheduledMeetingForCal[]>([]);

  // Selection and Filter States
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);
  const [appointmentToDelete, setAppointmentToDelete] =
    useState<FetchedAppointment | null>(null);
  const [eventToDelete, setEventToDelete] = useState<ConvertedEvent | null>(
    null
  );
  const [selectedEventForEdit, setSelectedEventForEdit] =
    useState<FetchedEvent | null>(null);
  const [selectedAppointmentForEdit, setSelectedAppointmentForEdit] =
    useState<FetchedAppointment | null>(null);

  // Popup State
  const [popupState, setPopupState] = useState<PopupState>({
    isOpen: false,
    date: null,
    tasks: [],
    position: {},
  });

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === "SET_DAILY_VIEW") {
        setDailyView(event.data.payload);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [setDailyView]);

  // Selected Task State
  const [selectedTask, setSelectedTask] = useState<CombinedGeneralEvent>({
    _id: "",
    archived: false,
    assignedTo: [],
    createdAt: "",
    createdBy: {
      id: "",
      name: { first: "", last: "" },
      email: "",
      avatar: "",
    },
    deadline: "",
    description: "",
    id: "",
    notices: [],
    project: null,
    startDate: "",
    status: "",
    subTasks: [],
    title: "",
    type: "",
    updatedAt: "",
  });

  return {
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
  };
};
