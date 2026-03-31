import React, { memo, useEffect, useState } from "react";

interface TaskContentProps {
  title: string;
  status: string;
  // handleStatusChange: (taskId: string, isCompleted: boolean) => void;
  isSubtask?: boolean;
  isDashboard?: boolean;
  taskId: string;
  setTaskDetailsModalOpen?: (isOpen: boolean) => void;
  editSubTask: boolean;
  // onUpdate: (title: string) => void;
}

const TaskContent: React.FC<TaskContentProps> = ({
  title,
  status,
  // handleStatusChange,
  isSubtask = false,
  isDashboard = false,
  taskId,
  setTaskDetailsModalOpen,
  editSubTask,
  // onUpdate,
}) => {
  // const isCompleted = isSubtask
  //   ? status === "Not Done"
  //   : status === "Completed";

  const isCompleted = isSubtask ? status === "true" : false
  const [editedTitle, setEditedTitle] = useState(title);

  useEffect(() => {
    setEditedTitle(title);
  }, [title, editSubTask]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditedTitle(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // onUpdate(editedTitle);
  };

  // const handleBlur = () => {
  //   onUpdate(editedTitle);
  // };

  return (
    <div className="grow mt-0.5 sm:mb-0 space-y-3">
      <div className="flex items-center">
        {/* Drag button */}
        {!isSubtask ||
          (isDashboard && (
            <button className="cursor-move mr-2">
              <span className="sr-only">Drag</span>
              <svg
                className="w-3 h-3 fill-gray-400 dark:fill-gray-500"
                viewBox="0 0 12 12"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M0 1h12v2H0V1Zm0 4h12v2H0V5Zm0 4h12v2H0V9Z"
                  fillRule="evenodd"
                />
              </svg>
            </button>
          ))}
        {/* Checkbox button */}
        <label className="flex items-center">
          <input
            type="checkbox"
            className="form-checkbox w-5 h-5 rounded-full peer"
            checked={isCompleted}
            disabled={editSubTask}
            // onChange={() => handleStatusChange(taskId, !isCompleted)}
          />
        </label>
        <div className={`relative grow ml-2 ${!editSubTask && "py-2"}`}>
          {!editSubTask && (
            <span
              className={`font-medium text-sm capitalize  ${
                isCompleted
                  ? "line-through text-gray-500"
                  : "text-gray-800 dark:text-gray-100"
              }`}
            >
              {title}
            </span>
          )}
          {editSubTask && (
            <form onSubmit={handleSubmit}>
              <input
                className="font-medium ml-1 border-0 rounded-lg w-11/12"
                value={editedTitle}
                onChange={handleTitleChange}
                // onBlur={handleBlur}
                autoFocus
              />
            </form>
          )}
          {/* {setTaskDetailsModalOpen && (
            <button
              className="bg-transparent absolute top-0 left-0 w-full bottom-0"
              aria-controls="taskDetails-modal"
              onClick={(e) => {
                e.stopPropagation();
                setTaskDetailsModalOpen(true);
              }}
            ></button>
          )} */}
        </div>
      </div>
    </div>
  );
};

export default memo(TaskContent);
