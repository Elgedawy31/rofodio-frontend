import React, { useEffect, useMemo } from "react";
import { format, isToday, isTomorrow, isThisWeek, isAfter } from "date-fns";
import { useDispatch, useSelector } from "react-redux";

import UnifiedEventCard from "./UnifiedEventCard";
import {
  fetchAppointments,
  fetchUserEvents,
  selectUserEvents,
  setActiveTab,
} from "@rofodio/store/events-slice";
import { transformEventsForSidebar } from "../../utils/eventTransformUtils";
import {
  ConvertedEvent,
  ConvertedGoogleEvent,
  FetchedAppointment,
  FetchedEvent,
} from "@rofodio/types/calendar";
import { AppDispatch } from "../../store/Store";

interface RootState {
  events: {
    appointments: FetchedAppointment[];
    activeTab: string;
    status: "idle" | "loading" | "succeeded" | "failed";
    userEvents: FetchedEvent[];
  };
}

interface OrganizedEvents {
  today: ConvertedEvent[];
  tomorrow: ConvertedEvent[];
  thisWeek: ConvertedEvent[];
  upcoming: ConvertedEvent[];
}

interface EventsSidebarProps {
  isOpen: boolean;
  googleEvents?: ConvertedGoogleEvent[];
  refreshTrigger?: number;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setOpenEditModal: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedAppointmentForEdit: React.Dispatch<
    React.SetStateAction<FetchedAppointment | null>
  >;
  setAppointmentToDelete: React.Dispatch<
    React.SetStateAction<FetchedAppointment | null>
  >;
  setDeleteModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedEventForEdit: React.Dispatch<
    React.SetStateAction<FetchedEvent | null>
  >;
  setOpenEditEventModal: React.Dispatch<React.SetStateAction<boolean>>;
  setDeleteEventModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  setEventToDelete: React.Dispatch<React.SetStateAction<ConvertedEvent | null>>;
}

function EventsSidebar({
  isOpen,
  googleEvents = [],
  setIsOpen,
  refreshTrigger = 0,
  setOpenEditModal,
  setSelectedAppointmentForEdit,
  setAppointmentToDelete,
  setDeleteModalOpen,
  setSelectedEventForEdit,
  setOpenEditEventModal,
  setDeleteEventModalOpen,
  setEventToDelete,
}: EventsSidebarProps) {
  const dispatch = useDispatch<AppDispatch>();
  const { appointments, activeTab, status } = useSelector(
    (state: RootState) => state.events
  );

  const rawUserEvents = useSelector(selectUserEvents);

  const userEvents = useMemo(() => {
    return transformEventsForSidebar(rawUserEvents);
  }, [rawUserEvents]);

  const user = useMemo(
    () => JSON.parse(localStorage.getItem("user") || "{}") as { id: string },
    []
  );
  const userId = user.id;

  // Organize events by time period
  const organizedEvents = useMemo(() => {
    // Convert appointments to same format as events
    const convertedAppointments = appointments.map((appt) => {
      const originaltask = {
        ...appt,
        createdBy: { avatar: null, email: "", id: appt.host, name: "" },
      };

      return {
        id: appt._id,
        eventStart: new Date(appt.startTime),
        eventEnd: new Date(appt.endTime),
        eventName: appt.title,
        description: appt.description || "",
        type: "appointment",
        originalTask: originaltask,
        eventColor: appt.color || "blue",
        status: "appointment",
        time: `${format(new Date(appt.startTime), "h:mm a")} - ${format(new Date(appt.endTime), "h:mm a")}`,
        date: format(new Date(appt.startTime), "MMM dd, yyyy"),
      };
    });

    // console.log({convertedAppointments, appointments, userEvents})

    const allEvents = [
      ...googleEvents,
      ...userEvents,
      ...convertedAppointments,
    ].map((event) => {
      // Handle potentially undefined originalTask
      const originalTask = event.originalTask || {
        startDate: new Date().toISOString(),
        deadline: null,
      };
      const startDate = new Date(
        "startDate" in originalTask && originalTask?.startDate
          ? originalTask.startDate
          : ("startTime" in originalTask && originalTask.startTime) ||
            new Date().toISOString()
      );
      const endDate =
        "deadline" in originalTask && originalTask.deadline
          ? new Date(originalTask.deadline)
          : "endTime" in originalTask && new Date(originalTask.endTime);

      return {
        id: event.id,
        eventStart: startDate,
        eventEnd: endDate,
        eventName: event.eventName,
        // just for safty, in case there was title and eventName is not defined
        // || (event as any).title
        description: event.description,
        type: event.type,
        originalTask: event.originalTask,
        // These properties are required by ConvertedEvent
        eventColor: event.eventColor || "blue",
        status: event.status || "event",
        // Format the time for display
        time: startDate
          ? `${format(startDate, "h:mm a")}${
              endDate ? ` - ${format(endDate, "h:mm a")}` : ""
            }`
          : "12:00 AM",
        date: format(startDate, "MMM dd, yyyy"),
      } as ConvertedEvent;
    });

    if (!allEvents.length)
      return { today: [], tomorrow: [], thisWeek: [], upcoming: [] };

    return allEvents.reduce<OrganizedEvents>(
      (acc, event) => {
        const startDate = new Date(event.eventStart || new Date());
        // console.log({acc, event, startDate})
        const eventObj = {
          ...event,
          title: event.eventName,
          // just for safty, in case there was title and eventName is not defined
          // || (event as any).title,
        };

        if (isToday(startDate)) {
          acc.today.push(eventObj);
        } else if (isTomorrow(startDate)) {
          acc.tomorrow.push(eventObj);
        } else if (
          isThisWeek(startDate) &&
          !isToday(startDate) &&
          !isTomorrow(startDate)
        ) {
          acc.thisWeek.push(eventObj);
        } else if (isAfter(startDate, new Date())) {
          acc.upcoming.push(eventObj);
        }

        return acc;
      },
      {
        today: [],
        tomorrow: [],
        thisWeek: [],
        upcoming: [],
      }
    );
  }, [googleEvents, userEvents, appointments]);

  useEffect(() => {
    dispatch(fetchAppointments());
    dispatch(fetchUserEvents());
  }, [dispatch, refreshTrigger]);

  interface Tab {
    id: string;
    label: string;
    events: ConvertedEvent[];
  }

  const tabs: Tab[] = [
    { id: "today", label: "Today", events: organizedEvents.today },
    {
      id: "week",
      label: "This Week",
      events: [...organizedEvents.tomorrow, ...organizedEvents.thisWeek],
    },
    { id: "upcoming", label: "Upcoming", events: organizedEvents.upcoming },
  ];
  // console.log({organizedEvents})
  // Function to render unified card
  const renderUnifiedCard = (item: ConvertedEvent | FetchedAppointment) => {
    const isEvt = "originalTask" in item;
    const cardItem = isEvt
      ? item
      : {
          ...item,
          id: (item as FetchedAppointment)._id,
          eventName: (item as FetchedAppointment).title,
          description: (item as FetchedAppointment).description || "",
          eventStart: new Date((item as FetchedAppointment).startTime),
          eventEnd: new Date((item as FetchedAppointment).endTime),
          type: "appointment",
          eventColor: (item as FetchedAppointment).color || "blue",
          status: "appointment",
        };

    return (
      <UnifiedEventCard
        key={cardItem.id}
        item={cardItem}
        userId={userId}
        setOpenEditModal={'type' in item && item.type !== "appointment" ? setOpenEditEventModal : setOpenEditModal}
        setSelectedItemForEdit={(item) => {
          if ('isRecurring' in item || 'recurrencePattern' in item ) {
            setSelectedEventForEdit(item as FetchedEvent);
          } else {
            setSelectedAppointmentForEdit(item as FetchedAppointment);
          }
        }}
        setItemToDelete={(item) => {
          if (item && "type" in item && item.type === "appointment") {
            setAppointmentToDelete(item as any);
          } else if (item) {
            setEventToDelete(item as ConvertedEvent);
          }
        }}
        setDeleteModalOpen={
          "type" in item && item.type === "appointment"
            ? setDeleteModalOpen
            : setDeleteEventModalOpen
        }
      />
    );
  };

  const handleTabClick = (tabId: string) => {
    dispatch(setActiveTab(tabId));
  };

  return (
    <div
      className={`fixed right-0 top-0 h-[calc(100vh-64px)] w-[340px] bg-gray-50 dark:bg-gray-800 shadow-lg transform transition-transform duration-300 ease-in-out ${
        isOpen ? "translate-x-0" : "translate-x-full"
      }`}
    >
      <div className="h-full flex flex-col border-l-1 dark:border-gray-700 border-gray-200 shadow dark:shadow-gray-700">
        {/* Events Section - top half */}
        <div className="flex-1 min-h-0">
          <button
            onClick={() => setIsOpen(false)}
            className=" absolute top-3 right-3 p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          <div className="p-3 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
              Events and Appointments
            </h2>
            {/* Tabs */}
            <div className="flex space-x-1 mt-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors duration-150
                    ${
                      activeTab === tab.id
                        ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow-sm"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                    }`}
                >
                  {tab.label}
                  {tab.events.length > 0 && (
                    <span
                      className={`ml-1 px-1.5 py-0.5 rounded-full text-xs
                      ${
                        activeTab === tab.id
                          ? "bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300"
                          : "bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-400"
                      }`}
                    >
                      {tab.events.length}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
          <div className="p-3 overflow-y-auto h-[calc(100%-88px)] custom-scrollbar">
            {googleEvents.length === 0 &&
            userEvents.length === 0 &&
            appointments.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                <svg
                  className="w-8 h-8 mb-2 opacity-50"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                {JSON.parse(localStorage.getItem("googleAccounts") || "[]")
                  .length > 0 ? (
                  <p className="text-xs text-center">
                    No upcoming events or appointments
                  </p>
                ) : (
                  <p className="text-xs text-center">
                    No upcoming events or appointments
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                {(tabs.find((tab) => tab.id === activeTab)?.events.length ||
                  0) > 0 ? (
                  tabs
                    .find((tab) => tab.id === activeTab)
                    ?.events.map(renderUnifiedCard) || null
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-gray-500 dark:text-gray-400">
                    <svg
                      className="w-6 h-6 mb-2 opacity-50"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <p className="text-xs text-center">
                      {activeTab === "today" &&
                        "No events or appointments today"}
                      {activeTab === "week" &&
                        "No events or appointments this week"}
                      {activeTab === "upcoming" &&
                        "No upcoming events or appointments"}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EventsSidebar;
