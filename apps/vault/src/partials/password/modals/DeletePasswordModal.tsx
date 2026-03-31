import React, { useState } from 'react';
import { Loader } from 'lucide-react';

interface DeletePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDelete?: () => void;
  siteName?: string;
}

const DeletePasswordModal: React.FC<DeletePasswordModalProps> = ({
  isOpen,
  onClose,
  onDelete,
  siteName = 'coursera.com',
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = () => {
    if (onDelete) {
      setIsLoading(true);
      onDelete();
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  // Close the modal when clicking on the backdrop
  const handleBackdropClick = () => {
    onClose();
  };

  // Prevent clicks inside the modal from propagating to the backdrop
  const handleModalClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={handleBackdropClick}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-lg w-full"
        onClick={handleModalClick}
      >
        <div className="flex flex-col gap-3 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
            Delete password for {siteName}?
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mb-8">
            Your {siteName} account won't be deleted
          </p>
        </div>

        <div className="flex justify-center gap-4 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-8 py-2 border border-red-500 text-red-500 dark:text-red-400 dark:border-red-400 font-medium rounded-full"
          >
            cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className={`px-8 py-2 ${isLoading ? 'bg-red-400' : 'bg-red-500'} text-white font-medium rounded-full hover:bg-red-400 flex items-center justify-center gap-2`}
            disabled={isLoading}
          >
            {isLoading && <Loader className="h-5 w-5 animate-spin" />}
            {isLoading ? 'Loading...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeletePasswordModal;
