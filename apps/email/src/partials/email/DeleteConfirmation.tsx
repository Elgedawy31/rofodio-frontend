import React from "react";
import { Trash2 } from "lucide-react";

interface DeleteConfirmationProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  folderName?: string;
  title?: string;
}

const DeleteConfirmation: React.FC<DeleteConfirmationProps> = ({
  isOpen,
  onClose,
  onConfirm,
  folderName,
  title = "Delete Folder",
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-gray-900/50 dark:bg-gray-900/80 z-50 flex items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md p-6 relative 
        transform transition-all duration-300 ease-in-out"
      >
        <div className="text-center">
          <div
            className="mx-auto flex items-center justify-center h-12 w-12 rounded-full 
            bg-red-100 dark:bg-red-900/30"
          >
            <Trash2 size={24} className="text-red-600 dark:text-red-500" />
          </div>

          <h2 className="mt-4 text-lg font-semibold text-gray-900 dark:text-gray-100">
            {title}
          </h2>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Are you sure you want to delete "{folderName}"? This action cannot
            be undone.
          </p>

          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 dark:text-gray-300 
                hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg
                transition-colors duration-200"
            >
              Cancel
            </button>

            <button
              onClick={onConfirm}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 
                dark:bg-red-600 dark:hover:bg-red-700
                text-white rounded-lg transition-colors duration-200"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmation;
