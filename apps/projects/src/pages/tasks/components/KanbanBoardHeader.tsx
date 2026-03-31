import AddModal from '@rofodio/ui/add-modal';
import AddTask, { AddTaskFormRef } from '@/components/client/Task/AddTask';
import { useDisclosure } from '@heroui/react';
import React, { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

interface KanbanBoardHeaderProps {
  isConnected: boolean;
}

const KanbanBoardHeader: React.FC<KanbanBoardHeaderProps> = ({ isConnected }) => {
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type") || "";
  const id = searchParams.get("id") || "";
  // for add task modal
  const { isOpen, onOpen, onClose } = useDisclosure();
  const formRef = useRef<AddTaskFormRef>(null);
  const [isAddTaskPending, setIsAddTaskPending] = useState(false);

  // submit form
  const handleSubmitForm = () => {
    formRef.current?.submitForm();
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-md mb-6 overflow-hidden">
      {/* <div className="h-1.5 bg-blue-600 dark:bg-blue-500"></div> */}

      <div className="p-5">
        <div className="flex flex-col md:flex-row justify-between items-center">
          {/* Left side - Title and basic info */}
          <div className="flex items-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mr-3 text-blue-600 dark:text-blue-400"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="3" y1="9" x2="21" y2="9"></line>
              <line x1="9" y1="21" x2="9" y2="9"></line>
            </svg>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Kanban Board
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {type === "project" ? "Manage your project tasks efficiently." : "Manage your job tasks efficiently."}
              </p>
            </div>
          </div>

          {/* Right side - Actions */}
          <div className="mt-4 md:mt-0 flex items-center space-x-3">
            <div className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
              {type === "project" ? "Project" : "Job"} Board
            </div>

            {/* <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors" onClick={onOpen}>
              Add Task
            </button> */}
          </div>
        </div>
      </div>
      {isOpen && <AddModal
        isOpen={isOpen}
        onClose={onClose}
        onSave={handleSubmitForm}
        title={`Add Task`}
        size="lg"
        isLoading={isAddTaskPending}
        cancelButtonText="Cancel"
      >
        <AddTask
          ref={formRef}
          jobID={type === "job" ? id ?? undefined : undefined}
          projectID={type === "project" ? id ?? undefined : undefined}
          // kanbanColumn={id}
          onClose={onClose}
          onPendingChange={setIsAddTaskPending}
        />
      </AddModal>}
    </div>
  );
};

export default KanbanBoardHeader;
