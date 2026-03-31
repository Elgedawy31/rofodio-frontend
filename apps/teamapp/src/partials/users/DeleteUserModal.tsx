import React from 'react';
import ModalBlank from "@rofodio/ui/modal-blank";
import { User } from "@rofodio/types/auth";

interface DeleteUserModalProps {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  currentDisplayedUser: User | null;
  handleDelete: () => Promise<void>;
  isDeleteLoading: boolean;
}

function DeleteUserModal({
  isOpen,
  setIsOpen,
  currentDisplayedUser,
  handleDelete,
  isDeleteLoading
}: DeleteUserModalProps) {
  return (
    <ModalBlank
      id="delete-user-modal"
      modalOpen={isOpen}
      setModalOpen={setIsOpen}
    >
      <div className="p-5 flex space-x-4">
        {/* Icon */}
        <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 bg-gray-100 dark:bg-gray-700">
          <svg
            className="shrink-0 fill-current text-red-500"
            width="16"
            height="16"
            viewBox="0 0 16 16"
          >
            <path d="M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm0 12c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm1-3H7V4h2v5z" />
          </svg>
        </div>
        {/* Content */}
        <div>
          {/* Modal header */}
          <div className="mb-2">
            <div className="text-lg font-semibold text-gray-800 dark:text-gray-100">
              Delete User?
            </div>
          </div>
          {/* Modal content */}
          <div className="text-sm mb-10">
            <div className="space-y-2">
              <p>
                Are you sure you want to delete the user{" "}
                {currentDisplayedUser?.name.first}{" "}
                {currentDisplayedUser?.name.last}? This action cannot be
                undone.
              </p>
            </div>
          </div>
          {/* Modal footer */}
          <div className="flex flex-wrap justify-end space-x-2">
            <button
              className="btn-sm border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 text-gray-800 dark:text-gray-300"
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </button>
            <button
              className="btn-sm bg-red-500 hover:bg-red-600 text-white"
              onClick={handleDelete}
              disabled={isDeleteLoading}
            >
              {isDeleteLoading ? 'loading...' : 'Yes, Delete User'}
            </button>
          </div>
        </div>
      </div>
    </ModalBlank>
  );
}

export default DeleteUserModal;
