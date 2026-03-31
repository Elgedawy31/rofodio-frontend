import React from "react";
import ModalBasic from "@rofodio/ui/modal-basic";
import {
  Calendar,
  Clock,
  Folder,
  Tag,
  AlertCircle,
  FileText,
} from "lucide-react";
import { TaskCard } from "@rofodio/types/dashboard";

interface TasksStatusModalProps {
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  tasks: TaskCard[];
  status: string;
}

const TasksStatusModal: React.FC<TasksStatusModalProps> = ({
  modalOpen,
  setModalOpen,
  tasks,
  status,
}) => {
  const getStatusBadgeClass = (status: string): string => {
    const classes: Record<string, string> = {
      Completed: "bg-green-100 text-green-800",
      "In Progress": "bg-yellow-100 text-yellow-800",
      Pending: "bg-blue-100 text-blue-800",
      Overdue: "bg-red-100 text-red-800",
    };
    return classes[status] || "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString?: string | Date): string => {
    if (!dateString) return "Not set";
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <ModalBasic
      id="tasks-modal"
      modalOpen={modalOpen}
      setModalOpen={setModalOpen}
      title={`${status} Tasks`}
    >
      <div className="p-4 max-h-[570px] overflow-y-auto custom-scrollbar">
        {tasks && tasks.length > 0 ? (
          <div className="space-y-4">
            {tasks.map((task) => (
              <div
                key={task._id}
                className="border dark:border-gray-700 rounded-lg p-5 bg-white dark:bg-gray-800 hover:shadow-lg transition-shadow duration-200"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-start space-x-3">
                    <FileText className="w-5 h-5 text-gray-500 dark:text-gray-400 mt-1" />
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white text-base">
                        {task.title}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-300 text-sm mt-1 line-clamp-2">
                        {task.description}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium inline-flex items-center space-x-1 ${getStatusBadgeClass(
                      task.status
                    )}`}
                  >
                    <AlertCircle className="w-4 h-4" />
                    <span>{task.status}</span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm mt-4">
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    <span className="text-gray-500 dark:text-gray-400">
                      Start:
                    </span>
                    <span className="text-gray-900 dark:text-gray-100 font-medium">
                      {formatDate(task.startDate)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    <span className="text-gray-500 dark:text-gray-400">
                      Deadline:
                    </span>
                    <span className="text-gray-900 dark:text-gray-100 font-medium">
                      {formatDate(task.deadline)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Tag className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    <span className="text-gray-500 dark:text-gray-400">
                      Type:
                    </span>
                    <span className="text-gray-900 dark:text-gray-100 capitalize font-medium">
                      {task.type}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Folder className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    <span className="text-gray-500 dark:text-gray-400">
                      Project:
                    </span>
                    <span className="text-gray-900 dark:text-gray-100 font-medium">
                      {task.project?.name || "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            No tasks found in this category.
          </div>
        )}
      </div>
    </ModalBasic>
  );
};

export default TasksStatusModal;
