import React, { useState, useEffect, useCallback, ReactElement } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FolderIcon, UsersIcon, ClockIcon } from "lucide-react";
import axios from "axios";
import Cookies from "js-cookie";
import { AppDispatch, RootState } from "../store/Store";
import ProjectCard from "../partials/dashboard/ProjectCard";
import DashboardCard from "../partials/dashboard/DashboardCard";
import TasksStatusCard from "@rofodio/ui/tasks-status-card";
import UserProjectsCard from "@rofodio/ui/user-projects-card";
import TaskListCard from "../partials/dashboard/TaskListCard";
import DashboardCalendar from "../partials/dashboard/DashboardCalendar";
import TodoTaks from "../partials/dashboard/TodoTasks";
import DashboardLayout from "../partials/dashboard/DashboardLayout";

import {
  fetchAppointments,
  selectAllAppointments,
} from "@rofodio/store/events-slice";

import {
  Event,
  GoogleAccount,
  GoogleEvent,
} from "@rofodio/types/dashboard";
import { FetchedEvent } from "@rofodio/types/calendar";
import showToast from "@rofodio/utils/show-toast";
import { getAuthHeaders } from "@rofodio/utils/utils";
import DashboardNotifications from "@/partials/dashboard/DashboardNotifications";

interface Stats {
  projects: {
    total: number;
    byType: {
      type: 'commercial' | 'residential' | 'industrial' | 'institutional' | 'infrastructure';
      count: number;
      currentMonth: number;
    }[];
  };
  tasks: {
    total: number;
    byStatus: {
      status: 'pending' | 'inProgress' | 'onHold' | 'completed' | 'cancelled';
      count: number;
      currentMonth: number;
    }[];
  };
  userRole: string;
  workspaceId: string;
  timePeriod: string;
}

const StatsInitial: Stats = {
  projects: {
    total: 0,
    byType: [
      { type: 'commercial', count: 0, currentMonth: 0 },
      { type: 'residential', count: 0, currentMonth: 0 },
      { type: 'industrial', count: 0, currentMonth: 0 },
      { type: 'institutional', count: 0, currentMonth: 0 },
      { type: 'infrastructure', count: 0, currentMonth: 0 },
    ],
  },
  tasks: {
    total: 0,
    byStatus: [
      { status: 'pending', count: 0, currentMonth: 0 },
      { status: 'inProgress', count: 0, currentMonth: 0 },
      { status: 'onHold', count: 0, currentMonth: 0 },
      { status: 'completed', count: 0, currentMonth: 0 },
      { status: 'cancelled', count: 0, currentMonth: 0 },
    ],
  },
  userRole: '',
  workspaceId: '',
  timePeriod: 'all',
}

function Dashboard(): ReactElement {
  const [stats, setStats] = useState<Stats>(StatsInitial);
  const { user, users } = useSelector((state: RootState) => state.auth);
  const { projects } = useSelector((state: RootState) => state.projects);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [UserEvents, setUserEvents] = useState<Event[]>([]);
  const [googleEvents, setGoogleEvents] = useState<GoogleEvent[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);

  const appointments = useSelector(selectAllAppointments);

  const listGoogleEvents = useCallback(
    async (calendarDate?: Date): Promise<void> => {
      try {
        const accounts: GoogleAccount[] = JSON.parse(
          localStorage.getItem("googleAccounts") || "[]"
        );
        if (!accounts.length) {
          setGoogleEvents([]);
          return;
        }

        // Use calendarDate if provided, otherwise use current date
        const currentDate = calendarDate || new Date();
        const startDate = new Date(
          currentDate.getFullYear(),
          currentDate.getMonth() - 1,
          1
        );
        const endDate = new Date(
          currentDate.getFullYear(),
          currentDate.getMonth() + 4,
          0
        );

        // Fetch events from all accounts
        const allEventsPromises = accounts.map(async (account) => {
          try {
            const response = await axios.get(
              "https://www.googleapis.com/calendar/v3/calendars/primary/events",
              {
                headers: {
                  Authorization: `Bearer ${account.token}`,
                },
                params: {
                  timeMin: startDate.toISOString(),
                  timeMax: endDate.toISOString(),
                  showDeleted: false,
                  singleEvents: true,
                  maxResults: 100,
                  orderBy: "startTime",
                },
              }
            );

            return response.data.items.map((event: FetchedEvent) => ({
              ...event,
              accountEmail: account.email,
            }));
          } catch (error) {
            showToast(
              `Error fetching events for account ${account.email}`,
              "error"
            );
            return [];
          }
        });

        const allEventsResults = await Promise.allSettled(allEventsPromises);
        const combinedEvents = allEventsResults
          .filter((result) => result.status === "fulfilled")
          .flatMap((result) => result.value)
          .map((event: any) => {
            const eventStart = new Date(
              event.start.dateTime || event.start.date
            );
            const eventEnd = new Date(event.end.dateTime || event.end.date);

            if (event.start.date && event.end.date) {
              eventEnd.setDate(eventEnd.getDate() - 1);
            }

            return {
              id: `${event.id}-${event.accountEmail}`,
              eventStart,
              eventEnd,
              eventName: event.summary,
              eventColor: "indigo",
              description: event.description || "",
              status: "google",
              type: "google",
            };
          });

        setGoogleEvents(combinedEvents);
      } catch (error) {
        showToast("Error fetching Google Calendar events", "error");
        setGoogleEvents([]);
      }
    },
    []
  );



  const fetchStats = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_BASE_URL}/crm/stats`, getAuthHeaders());
      if (response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
      showToast(`Failed to fetch stats: ${error}`, 'error');
    }
  };

  const fetchUserEvents = async (): Promise<void> => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/events/my-events`,
        {
          headers: {
            Authorization: `Bearer ${Cookies.get("token")}`,
          },
        }
      );

      const eventsData = Array.isArray(response.data) ? response.data : [];
      const convertedEvents = eventsData.map((evt: FetchedEvent) => {
        return {
          id: evt.id || evt._id,
          startDate: evt.startTime,
          deadline: evt.endTime,
          title: evt.title,
        };
      });

      setUserEvents(convertedEvents);
    } catch (error) {
      showToast("Error fetching user events", "error");
    }
  };

  useEffect(() => {
    if (user) {
      dispatch(fetchAppointments());
      fetchAppointments();
      fetchUserEvents();
      listGoogleEvents();
    }
  }, [user, dispatch]);


  useEffect(() => {
    const storedAccounts = JSON.parse(
      localStorage.getItem("googleAccounts") || "[]"
    );
    if (storedAccounts.length > 0 && !selectedAccount) {
      setSelectedAccount(storedAccounts[0].email);
    }
    fetchStats();
  }, []);


  return (
    <>
      <main className="grow dark:bg-gray-900 bg-[#FAFAFA]">
        <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
          {/* Cards */}
          {user?.isWorkspaceAdmin ? (
            <DashboardLayout>
              {/* Stats Cards */}
              <DashboardCard
                id="totalProjects"
                title="Total Projects"
                count={stats?.projects?.total || 0}
                icon={FolderIcon}
                description="total"
                trend={0}
                onClick={() => { }}
              />
              <DashboardCard
                id="totalMembers"
                title="Members"
                count={users && users.length ? users.length : 0}
                icon={UsersIcon}
                description="members"
                trend={0}
                onClick={() => { }}
              />
              <DashboardCard
                id="completedProjects"
                title="Completed Projects"
                count={
                  projects?.filter((p) => p.status === "Completed").length || 0
                }
                icon={ClockIcon}
                description="this month"
                trend={0}
                onClick={() => { }}
              />

              {/* Project Status Cards */}
              {stats?.projects?.byType?.map((stat) => {
                return (
                  <div key={stat.type} id={stat.type}>
                    <ProjectCard
                      type={stat.type}
                      currentMonthProjects={stat.currentMonth}
                      total={stat.count || 0}
                    />
                  </div>
                )
              })}


              {/* Task Status Cards */}


              {stats?.tasks?.byStatus?.map((stat) => {
                return (
                  <div key={stat.status} id={stat.status}>
                    <TasksStatusCard
                      status={stat.status}
                      currentMonthTasksCount={stat.currentMonth}
                    />
                  </div>
                )
              })}


              {/* Calendar */}
              <div id="calendar">
                <DashboardCalendar
                  events={[]}
                  appointments={
                    [
                      ...appointments.map((apt) => ({
                        startDate: apt.startTime,
                        deadline: apt.endTime,
                        title: apt.title,
                      })),
                      ...UserEvents,
                    ] as Event[]
                  }
                  googleEvents={googleEvents as GoogleEvent[]}
                  listGoogleEvents={listGoogleEvents}
                />
              </div>

              {/* Todo and Notifications */}
              <div id="todo">
                <TodoTaks personalTasks={[]} height={"h-full"} />
              </div>
              <div id="notifications">
                <DashboardNotifications />
              </div>
            </DashboardLayout>
          ) : (
            <DashboardLayout>
              {/* Task Status Cards */}
              <div id="inProgressTasks">
                <TaskListCard
                  title="Current Tasks"
                  status="In Progress"
                  tasks={[]}
                  statusColor=""
                />
              </div>
              <div id="overdueTasks">
                <TaskListCard
                  title="Overdue Tasks"
                  status="Overdue"
                  tasks={[]}
                  statusColor=""
                />
              </div>
              <div id="reviewTasks">
                <TaskListCard
                  title="Tasks In Review"
                  status="On Review"
                  tasks={[]}
                  statusColor=""
                />
              </div>
              <div id="completedTasks">
                <TaskListCard
                  title="Completed Tasks"
                  status="Completed"
                  tasks={[]}
                  statusColor=""
                />
              </div>

              {/* Projects Card */}
              <div id="projects">
                <UserProjectsCard
                  projects={projects as any}
                  onClick={(project) =>
                    navigate(`/teamApp/projects/project-details/${project._id}`)
                  }
                />
              </div>

              {/* Calendar */}
              <div id="calendar">
                <DashboardCalendar
                  events={[]}
                  appointments={
                    [
                      ...appointments.map((apt) => ({
                        startDate: apt.startTime,
                        deadline: apt.endTime,
                        title: apt.title,
                      })),
                      ...UserEvents,
                    ] as any
                  }
                  googleEvents={googleEvents as any}
                  listGoogleEvents={listGoogleEvents}
                />
              </div>

              {/* Todo and Notifications */}
              <div id="todo">
                <TodoTaks personalTasks={[]} height={"h-full"} />
              </div>
              <div id="notifications">
                <DashboardNotifications />
              </div>
            </DashboardLayout>
          )}
        </div>
      </main>

    </>
  );
}

export default Dashboard;
