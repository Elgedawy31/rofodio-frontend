import { useCallback } from "react";
// import { useDispatch } from "react-redux";
// import {
//   fetchAllTeamTasks,
//   fetchAllProjectsTasks,
//   fetchAllPersonalTasks,
//   fetchAllWorkTasks,
// } from "@rofodio/store/tasks-slice";
// import { fetchProjectsKanban } from "@rofodio/store/projects-slice";
// import { KanbanColumn } from "@rofodio/types/projectsKanban";
// import { Task, TasksKanban } from "@rofodio/types/tasksKanban";
// import { AppDispatch } from "../../store/Store";
import {
  CalendarProject,
  CombinedGeneralEvent,
  ScheduledMeetingForCal,
} from "@rofodio/types/calendar";
import showToast from "@rofodio/utils/show-toast";
import axios from "axios";
import Cookies from "js-cookie";

interface UseCalendarTasksProps {
  // setPersonalTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  // setTeamTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  // setProjectTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  // setWorkTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  // setProjects: React.Dispatch<React.SetStateAction<CalendarProject[]>>;
  setMeetings: React.Dispatch<React.SetStateAction<ScheduledMeetingForCal[]>>;
  // personalTasks: Task[];
  // teamTasks: Task[];
  // projectTasks: Task[];
  // workTasks: Task[];
}

export const useCalendarTasks = ({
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
}: UseCalendarTasksProps) => {
  // const dispatch = useDispatch();
  // const appDispatch = dispatch as AppDispatch;

  // Function to fetch meetings (duplicated from MeetingRoomContext)
  const getAllMeetings = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_BASE_URL}/meet/`,
        {
          headers: {
            Authorization: `Bearer ${Cookies.get("token")}`,
          },
          signal,
        }
      );
      setMeetings(response.data.scheduled || []);
      return response.data;
    } catch (error) {
      if (!axios.isCancel(error)) {
        showToast("Error fetching meetings", "error");
      }
    }
  }, []);

  // const handleTasks = (
  //   response: TasksKanban | undefined,
  //   setTasks: React.Dispatch<React.SetStateAction<Task[]>>
  // ) => {
  //   const tasks = (
  //     response?.columns?.flatMap((column) => column.tasks) || []
  //   ).map((task) => ({
  //     ...task,
  //   }));
  //   setTasks(tasks);
  // };

  // const fetchAllTaskTypes = async (signal?: AbortSignal) => {
  //   try {
  //     const [personalRes, teamRes, projectRes, workRes, projectsKanbanRes] =
  //       await Promise.all([
  //         appDispatch(fetchAllPersonalTasks()).unwrap(),
  //         appDispatch(fetchAllTeamTasks()).unwrap(),
  //         appDispatch(fetchAllProjectsTasks()).unwrap(),
  //         appDispatch(fetchAllWorkTasks()).unwrap(),
  //         appDispatch(fetchProjectsKanban()).unwrap(),
  //       ]);

  //     if (signal?.aborted) return;

  //     handleTasks(personalRes, setPersonalTasks);
  //     handleTasks(teamRes, setTeamTasks);
  //     handleTasks(projectRes, setProjectTasks);
  //     handleTasks(workRes, setWorkTasks);

  //     const allProjects = projectsKanbanRes.columns.flatMap((column: any) => {
  //       return (column.projects || []).map((project: any) => ({
  //         ...project,
  //         columnColor: column.badgeColor,
  //       }));
  //     });
  //     await getAllMeetings(signal);
  //     setProjects(allProjects);
  //   } catch (error) {
  //     if (!axios.isCancel(error)) {
  //       showToast("Error fetching tasks", "error");
  //     }
  //   }
  // };

  // const refreshTasks = async (): Promise<Task[]> => {
  //   try {
  //     const [personalRes, teamRes, projectRes, workRes] = await Promise.all([
  //       appDispatch(fetchAllPersonalTasks()).unwrap(),
  //       appDispatch(fetchAllTeamTasks()).unwrap(),
  //       appDispatch(fetchAllProjectsTasks()).unwrap(),
  //       appDispatch(fetchAllWorkTasks()).unwrap(),
  //     ]);

  //     handleTasks(personalRes, setPersonalTasks);
  //     handleTasks(teamRes, setTeamTasks);
  //     handleTasks(projectRes, setProjectTasks);
  //     handleTasks(workRes, setWorkTasks);

  //     const allTasks = [
  //       ...(personalRes?.columns?.flatMap((column) => column.tasks) || []),
  //       ...(teamRes?.columns?.flatMap((column) => column.tasks) || []),
  //       ...(projectRes?.columns?.flatMap((column) => column.tasks) || []),
  //       ...(workRes?.columns?.flatMap((column) => column.tasks) || []),
  //     ];

  //     return allTasks;
  //   } catch (error) {
  //     showToast("Error refreshing tasks", "error");
  //     return [];
  //   }
  // };

  // const handleTaskClick = useCallback(
  //   async (task: CombinedGeneralEvent): Promise<CombinedGeneralEvent> => {
  //     const taskId = task._id || task.id;

  //     try {
  //       const allTasks = [
  //         ...personalTasks,
  //         ...teamTasks,
  //         ...projectTasks,
  //         ...workTasks,
  //       ];

  //       const updatedTask = allTasks.find((t) => t._id === taskId);

  //       // if (!updatedTask) {
  //       //   const refreshedTasks = await refreshTasks();
  //       //   updatedTask = refreshedTasks.find((t) => t._id === taskId);
  //       // }

  //       return updatedTask
  //         ? {
  //             ...updatedTask,
  //             // updatedTask.id is just for type safety, it should be _id
  //             id: (updatedTask as any).id || updatedTask._id || task.id,
  //           }
  //         : task;
  //     } catch (error) {
  //       showToast("Error fetching task details", "error");
  //       return task;
  //     }
  //   },
  //   [personalTasks, teamTasks, projectTasks, workTasks]
  // );

  return {
    // fetchAllTaskTypes,
    // refreshTasks,
    // handleTaskClick,
    getAllMeetings,
  };
};
