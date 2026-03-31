import React, { useState } from 'react';
import { Copy, Loader } from 'lucide-react';

interface ViewPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExtend?: () => void;
  siteName?: string;
  password?: string;
  expirationDate?: string;
}

const ViewPasswordModal: React.FC<ViewPasswordModalProps> = ({
  isOpen,
  onClose,
  onExtend,
  siteName = 'coursera.com',
  password = 'gxjdvjav1234',
  expirationDate = '15/4/2025',
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleExtend = () => {
    if (onExtend) {
      setIsLoading(true);
      onExtend();
      setIsLoading(false);
    }
  };

  const handleCopy = () => {
    if (password) {
      navigator.clipboard.writeText(password);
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
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{siteName}</h2>
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 flex justify-between bg-white dark:bg-gray-700">
            <p className="text-gray-900 dark:text-white">{password}</p>
            <Copy
              className="text-gray-500 dark:text-gray-400 w-6 h-6 cursor-pointer hover:text-primary-700 dark:hover:text-primary-400"
              onClick={handleCopy}
            />
          </div>
          <div className="mb-12">
            <span className="text-red-500 mr-2">Expiration Date</span>
            <span className="text-gray-900 dark:text-white">{expirationDate}</span>
          </div>
        </div>

        <div className="flex justify-center gap-4 mt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-8 py-2 border border-primary-700 text-primary-700 dark:text-primary-400 dark:border-primary-400 font-medium rounded-full"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleExtend}
            className={`px-8 py-2 ${isLoading ? 'bg-primary-400' : 'bg-primary-700'} text-white font-medium rounded-full hover:bg-primary-400 flex items-center justify-center gap-2`}
            disabled={isLoading}
          >
            {isLoading && <Loader className="h-5 w-5 animate-spin" />}
            {isLoading ? 'Loading...' : 'Extend'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewPasswordModal;
