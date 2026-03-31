import { Task } from "@rofodio/types/tasksKanban";
import {
  CalendarProject,
  ScheduledMeetingForCal,
} from "@rofodio/types/calendar";

export const normalizeDate = (date: Date) => {
  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);
  return normalized;
};

export const getEventColor = (status: string) => {
  switch (status) {
    case "Done":
    case "completed":
    case "Completed":
      return "green";
    case "In Progress":
      return "yellow";
    case "InReview":
    case "In Review":
    case "On Review":
      return "blue";
    case "To Do":
    case "Pending":
    case "pending":
      return "black";
    default:
      return "gray";
  }
};

export const eventColor = (color: string) => {
  switch (color) {
    case "#00875A":
      return "text-white bg-emerald-600";
    case "#57D9A3":
      return "text-white bg-green-300";
    case "#2684FF":
      return "text-white bg-blue-500";
    case "#FFC400":
      return "text-white bg-amber-400";
    case "#040A0F":
      return "text-white bg-gray-950";
    case "#9CA3AF":
      return "text-white bg-gray-400";

    case "To Do":
    case "Pending":
    case "pending":
    case "black":
      return "text-white bg-gray-800  dark:text-black dark:bg-gray-100";
    case "indigo":
      return "text-white bg-primary-500";
    case "blue":
    case "InReview":
    case "In Review":
    case "On Review":
      return "text-white bg-blue-400";
    case "yellow":
    case "In Progress":
      return "text-white bg-yellow-400";
    case "green":
    case "Done":
    case "completed":
    case "Completed":
      return "text-white bg-green-500";
    case "red":
      return "text-white bg-red-500";
    case "purple":
    case "appointment":
      return "text-white bg-purple-500";
    default:
      return "text-white bg-gray-400";
  }
};

export const beforeColor = (color: string) => {
  switch (color) {
    case "#00875A":
      return "before:border-r-emerald-600";
    case "#57D9A3":
      return "before:border-r-green-300";
    case "#2684FF":
      return "before:border-r-blue-500";
    case "#FFC400":
      return "before:border-r-amber-400";
    case "#040A0F":
      return "before:border-r-gray-950";
    case "#9CA3AF":
      return "before:border-r-gray-400";

    case "black":
      return "before:border-r-gray-800 dark:before:border-r-gray-100";
    case "indigo":
      return "before:border-r-primary-500";
    case "blue":
      return "before:border-r-blue-400";
    case "yellow":
      return "before:border-r-yellow-400";
    case "green":
      return "before:border-r-green-500";
    case "red":
      return "before:border-r-red-500";
    case "purple":
      return "before:border-r-purple-500";
    default:
      return "";
  }
};

export const afterColor = (color: string) => {
  switch (color) {
    case "#00875A":
      return "after:border-l-emerald-600";
    case "#57D9A3":
      return "after:border-l-green-300";
    case "#2684FF":
      return "after:border-l-blue-500";
    case "#FFC400":
      return "after:border-l-amber-400";
    case "#040A0F":
      return "after:border-l-gray-950";
    case "#9CA3AF":
      return "after:border-l-gray-400";

    case "black":
      return "after:border-l-gray-800 dark:after:border-l-gray-100";
    case "indigo":
      return "after:border-l-primary-500";
    case "blue":
      return "after:border-l-blue-400";
    case "yellow":
      return "after:border-l-yellow-400";
    case "green":
      return "after:border-l-green-500";
    case "red":
      return "after:border-l-red-500";
    case "purple":
      return "after:border-l-purple-500";
    default:
      return "";
  }
};

export const afterEndColor = (color: string) => {
  switch (color) {
    case "#00875A":
      return "after:border-emerald-600";
    case "#57D9A3":
      return "after:border-green-300";
    case "#2684FF":
      return "after:border-blue-500";
    case "#FFC400":
      return "after:border-amber-400";
    case "#040A0F":
      return "after:border-gray-950";
    case "#9CA3AF":
      return "after:border-gray-400";

    case "black":
      return `after:border-gray-800 dark:after:border-gray-100`;
    case "indigo":
      return `after:border-primary-500`;
    case "blue":
      return `after:border-blue-400`;
    case "yellow":
      return `after:border-yellow-400`;
    case "green":
      return `after:border-green-500`;
    case "red":
      return `after:border-red-500`;
    case "purple":
      return "after:border-purple-500";
    default:
      return "";
  }
};

export const beforeEndColor = (color: string) => {
  switch (color) {
    case "#00875A":
      return "before:border-emerald-600";
    case "#57D9A3":
      return "before:border-green-300";
    case "#2684FF":
      return "before:border-blue-500";
    case "#FFC400":
      return "before:border-amber-400";
    case "#040A0F":
      return "before:border-gray-950";
    case "#9CA3AF":
      return "before:border-gray-400";

    case "black":
      return `before:border-gray-800 dark:before:border-gray-100`;
    case "indigo":
      return `before:border-primary-500`;
    case "blue":
      return `before:border-blue-400`;
    case "yellow":
      return `before:border-yellow-400`;
    case "green":
      return `before:border-green-500`;
    case "red":
      return `before:border-red-500`;
    case "purple":
      return "before:border-purple-500";
    default:
      return "";
  }
};

export const convertTasksToEvents = (tasks: Task[]) => {
  if (!tasks) return [];

  // Filter out archived tasks before converting to events
  const nonArchivedTasks = tasks.filter((task) => !task.archived);
  return nonArchivedTasks.map((task) => {
    const startDate = task.startDate ? new Date(task.startDate) : null;
    if (startDate) {
      startDate.setHours(0, 0, 0, 0);
    }

    const endDate = task.deadline ? new Date(task.deadline) : null;
    if (endDate) {
      // Set end date to 23:59:59 to ensure it's included in the last day
      endDate.setHours(23, 59, 59, 999);
    }
    return {
      id: task._id,
      eventStart: startDate,
      eventEnd: endDate,
      eventName: task.title,
      eventColor: getEventColor(task.status),
      description: task.description,
      status: task.status,
      type: task.type,
      originalTask: task,
    };
  });
};

export const convertProjectsToEvents = (projects: CalendarProject[]) => {
  return projects.map((project) => ({
    id: project._id,
    eventStart: new Date(project.startDate),
    eventEnd: new Date(project.deadline),
    eventName: project.title,
    eventColor: project.columnColor || "orange",
    description: project.description,
    status: project.status,
    type: "project",
    originalTask: project,
  }));
};

// Function to convert meetings to calendar events format
export const convertMeetingsToEvents = (meetings: ScheduledMeetingForCal[]) => {
  return meetings.map((meeting) => {
    const startTime = new Date(meeting.startTime);
    // Default to 1 hour duration since meeting duration isn't available
    const duration = 3600000; // 1 hour in ms

    // Ensure minimum duration of 30 minutes for visibility
    const minDuration = Math.max(duration, 1800000); // At least 30 minutes

    return {
      id: meeting.id,
      eventStart: startTime,
      eventEnd: new Date(startTime.getTime() + minDuration),
      eventName: meeting.name,
      eventColor: "#9CA3AF",
      description: `Meeting with ${meeting.invitees.map((i: any) => i.name.first).join(", ")}`,
      status: "Scheduled",
      type: "meeting",
      isPrivate: meeting.isPrivate,
      originalTask: {
        ...meeting,
        type: "meeting",
      },
    };
  });
};
