import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import TaskContent from "../tasks/tasksList/TaskContent";
import {
  fetchAllPersonalTasks,
  updateTaskById,
} from "@rofodio/store/tasks-slice";
import { AppDispatch } from "../../store/Store";
import { Task } from "@rofodio/types/tasksKanban";
import showToast from "@rofodio/utils/show-toast";

interface TodoTasksProps {
  personalTasks: Task[];
  height?: string;
  className?: string;
}

const TodoTasks: React.FC<TodoTasksProps> = ({
  personalTasks,
  height,
  className,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const [localTasks, setLocalTasks] = useState<Task[]>([]);

  // Update local tasks when personalTasks prop changes
  useEffect(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const filtered = personalTasks.filter((task) => {
      if (task.status === "Completed") return false;
      if (!task.startDate && !task.deadline) return true;
      if (task.startDate) {
        const taskDate = new Date(task.startDate);
        taskDate.setHours(0, 0, 0, 0);
        return taskDate.getTime() === today.getTime();
      }
      return false;
    });

    setLocalTasks(filtered);
  }, [personalTasks]);

  const handleStatusChange = async (
    taskId: string,
    newStatus: boolean
  ): Promise<void> => {
    try {
      // Update UI immediately
      setLocalTasks((prevTasks) =>
        prevTasks.map((task) =>
          task._id === taskId
            ? { ...task, status: newStatus ? "Completed" : "Pending" }
            : task
        )
      );

      // Update backend
      await dispatch(
        updateTaskById({
          id: taskId,
          updates: { status: newStatus ? "Completed" : "Pending" },
        })
      ).unwrap();

      // Refresh all tasks
      dispatch(fetchAllPersonalTasks());
    } catch (error) {
      // Revert UI change if backend update fails
      setLocalTasks((prevTasks) =>
        prevTasks.map((task) =>
          task._id === taskId
            ? { ...task, status: !newStatus ? "Completed" : "Pending" }
            : task
        )
      );
      showToast("Failed to update task status", "error");
    }
  };

  return (
    <div
      className={`bg-[#FCFCFD] dark:bg-[#1F2937] rounded-xl  ${height ? height : "h-[370px]"
        } ${className ? className : ""}`}
    >
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
            Today's ToDo
          </h3>
        </div>

        <div className="overflow-y-auto custom-scrollbar max-h-[calc(50vh-8rem)]">
          {localTasks.length > 0 ? (
            <div className="space-y-2">
              {localTasks.map((task) => (
                <div
                  key={task._id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg"
                >
                  <TaskContent
                    title={task.title}
                    status={task.status}
                    handleStatusChange={handleStatusChange}
                    isSubtask={false}
                    taskId={task._id}
                    isDashboard={true}
                    // Use any type for problematic props
                    {...({} as any)}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-slate-500 dark:text-slate-400">
              No tasks for today
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TodoTasks;
