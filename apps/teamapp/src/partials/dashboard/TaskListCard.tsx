import React, { useState } from "react";
import { CalendarIcon } from "lucide-react";
import { Task } from "@rofodio/types/tasksKanban";

interface TasksData {
  tasks?: Task[];
  [key: string]: any;
}

interface TaskListCardProps {
  title: string;
  status: string;
  tasks?: TasksData | Task[];
  statusColor?: string;
}

type TimeFilterType = "W" | "M" | "Y" | "YTD";

const TaskListCard: React.FC<TaskListCardProps> = ({
  title,
  status,
  tasks,
  statusColor,
}) => {
  const [timeFilter, setTimeFilter] = useState<TimeFilterType>("W"); // W, M, Y, YTD

  const getFilteredTasks = (): Task[] => {
    const currentDate = new Date();
    let taskList: Task[] = [];

    if (Array.isArray(tasks)) {
      taskList = tasks;
    } else if (tasks && "tasks" in tasks && Array.isArray(tasks.tasks)) {
      taskList = tasks.tasks;
    }

    const statusFilteredTasks = taskList.filter((task) => {
      if (status === "Completed") return task.status === "Completed";
      if (status === "Overdue") {
        if (!task.deadline) return false;
        const deadline = new Date(task.deadline);
        return deadline < currentDate && task.status !== "Completed";
      }
      if (status === "In Progress") return task.status === "In Progress";
      if (status === "On Review") return task.status === "On Review";
      return false;
    });

    return statusFilteredTasks.filter((task) => {
      const taskDate = new Date(task.updatedAt);
      switch (timeFilter) {
        case "W": {
          const weekAgo = new Date(
            currentDate.getTime() - 7 * 24 * 60 * 60 * 1000
          );
          return taskDate >= weekAgo;
        }
        case "M": {
          const monthAgo = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() - 1
          );
          return taskDate >= monthAgo;
        }
        case "Y": {
          const yearAgo = new Date(
            currentDate.getFullYear() - 1,
            currentDate.getMonth()
          );
          return taskDate >= yearAgo;
        }
        case "YTD": {
          const startOfYear = new Date(currentDate.getFullYear(), 0, 1);
          return taskDate >= startOfYear;
        }
        default:
          return true;
      }
    });
  };

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      Completed: "bg-green-500",
      Overdue: "bg-red-500",
      "In Progress": "bg-yellow-500",
      "On Review": "bg-blue-500",
    };
    return colors[status] || "bg-gray-500";
  };

  return (
    <div className="bg-[#FCFCFD] dark:bg-[#1F2937] rounded-xl  p-6">
      <div className="flex items-center justify-between mb-4 flex-wrap">
        <div className="flex items-center space-x-2">
          <div
            className={`w-2 h-2 rounded-full shrink-0 ${getStatusColor(
              status
            )}`}
          />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
            {title}
          </h3>
        </div>
        <div className="flex space-x-1 text-sm">
          {(["W", "M", "Y", "YTD"] as TimeFilterType[]).map((period) => (
            <button
              key={period}
              onClick={() => setTimeFilter(period)}
              className={`px-2 py-1 rounded ${timeFilter === period
                  ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
        {getFilteredTasks().map((task) => (
          <div
            key={task._id}
            className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h4 className="font-medium text-slate-800 dark:text-slate-100">
                  {task.title}
                </h4>
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-1">
                  {task.description}
                </p>
              </div>
              <div className="flex items-center space-x-2 text-sm text-slate-500 dark:text-slate-400">
                <CalendarIcon className="w-4 h-4" />
                <span>{new Date(task.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        ))}
        {getFilteredTasks().length === 0 && (
          <div className="text-center py-4 text-slate-500 dark:text-slate-400">
            No tasks found for this period
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskListCard;
