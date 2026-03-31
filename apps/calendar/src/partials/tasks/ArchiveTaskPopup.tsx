import React, { useRef, useEffect } from "react";
import { useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
// import {
//   fetchAllTeamTasks,
//   fetchAllProjectsTasks,
//   fetchAllPersonalTasks,
//   fetchAllProjectTasks,
//   fetchAllWorkTasks,
//   updateTaskById,
// } from "@rofodio/store/tasks-slice";
import Transition from "@rofodio/ui/transition";
import { AppDispatch } from "../../store/Store";

interface Task {
  _id?: string;
  title?: string;
  archived?: boolean;
}

interface ArchiveTaskPopupProps {
  task: Task;
  modalOpen: boolean;
  setModalOpen: (open: boolean) => void;
  projectId?: string;
  onArchiveComplete?: () => void;
}

const ArchiveTaskPopup: React.FC<ArchiveTaskPopupProps> = ({
  task,
  modalOpen,
  setModalOpen,
  projectId,
  onArchiveComplete,
}) => {
  const modalContent = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch<AppDispatch>();
  const { taskType } = useParams<{ taskType: string }>();

  // Close on click outside
  useEffect(() => {
    const clickHandler = ({ target }: MouseEvent) => {
      if (!modalOpen || !modalContent.current?.contains(target as Node)) return;
      setModalOpen(false);
    };
    document.addEventListener("click", clickHandler);
    return () => document.removeEventListener("click", clickHandler);
  }, [modalOpen, setModalOpen]);

  // Close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }: KeyboardEvent) => {
      if (!modalOpen || keyCode !== 27) return;
      setModalOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  }, [modalOpen, setModalOpen]);

  // const handleArchiveTask = (e: React.MouseEvent<HTMLButtonElement>) => {
  //   e.preventDefault();
  //   if (task && task._id) {
  //     dispatch(
  //       updateTaskById({ id: task._id, updates: { archived: true } })
  //     ).then(() => {
  //       if (taskType === "personal") {
  //         dispatch(fetchAllPersonalTasks());
  //       } else if (taskType === "work") {
  //         dispatch(fetchAllWorkTasks());
  //       } else if (taskType === "team") {
  //         dispatch(fetchAllTeamTasks());
  //       } else if (taskType === "project") {
  //         if (projectId === "all-projects") {
  //           dispatch(fetchAllProjectsTasks());
  //         } else {
  //           if (projectId) {
  //             dispatch(fetchAllProjectTasks({ id: projectId }));
  //           }
  //         }
  //       }
  //       setModalOpen(false);
  //       if (onArchiveComplete) {
  //         onArchiveComplete();
  //       }
  //     });
  //   }
  // };

  return (
    <>
      {/* Modal backdrop */}
      {modalOpen && (
        <div
          className="fixed inset-0 bg-gray-900 bg-opacity-30 z-50 transition-opacity"
          aria-hidden="true"
        />
      )}
      {/* Modal dialog */}
      <Transition
        className="fixed inset-0 z-50 overflow-hidden flex items-center my-4 justify-center px-4 sm:px-6"
        role="dialog"
        aria-modal="true"
        show={modalOpen}
        enter="transition ease-in-out duration-200"
        enterStart="opacity-0 translate-y-4"
        enterEnd="opacity-100 translate-y-0"
        leave="transition ease-in-out duration-200"
        leaveStart="opacity-100 translate-y-0"
        leaveEnd="opacity-0 translate-y-4"
      >
        <div
          ref={modalContent}
          className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-auto max-w-md w-full max-h-full"
        >
          {/* Modal header */}
          <div className="px-5 py-3 border-b border-gray-200 dark:border-gray-700/60">
            <div className="flex justify-between items-center">
              <div className="font-semibold text-gray-800 dark:text-gray-100">
                Archive Task
              </div>
              <button
                className="text-gray-400 dark:text-gray-500 hover:text-gray-500 dark:hover:text-gray-400"
                onClick={() => setModalOpen(false)}
              >
                <div className="sr-only">Close</div>
                <svg className="w-4 h-4 fill-current">
                  <path d="M7.95 6.536l4.242-4.243a1 1 0 111.415 1.414L9.364 7.95l4.243 4.242a1 1 0 11-1.415 1.415L7.95 9.364l-4.243 4.243a1 1 0 01-1.414-1.415L6.536 7.95 2.293 3.707a1 1 0 011.414-1.414L7.95 6.536z" />
                </svg>
              </button>
            </div>
          </div>
          <div className="p-5">
            <p className="mb-4 text-gray-700 dark:text-gray-300">
              Are you sure you want to Archive{" "}
              <span className="font-bold">"{task?.title}"</span> task ?
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
              <button
                // onClick={handleArchiveTask}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                Archive
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </>
  );
};

export default ArchiveTaskPopup;
