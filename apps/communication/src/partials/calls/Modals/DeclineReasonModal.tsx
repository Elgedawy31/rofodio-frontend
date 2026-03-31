import React, { useState } from 'react';
import { X } from 'lucide-react';

const DeclineReasonModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  const [selectedReason, setSelectedReason] = useState('');

  const reasons = [
    'Busy in another call',
    'In a meeting',
    'Break time',
    'End of shift',
    'Technical issues'
  ];

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleSubmit = () => {
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-sm shadow-xl">
        {/* Header */}
        <div className="flex justify-between items-center p-4 ">
          <h2 className="text-lg font-medium">Call Declined</h2>
          <button
            onClick={onClose}
            className="hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          <p className="text-gray-600 dark:text-gray-300 mb-4 dark:text-gray-300">
            Please provide a reason for declining the call
          </p>
          <select
            value={selectedReason}
            onChange={(e) => setSelectedReason(e.target.value)}
            className="w-full p-2 border rounded-lg mb-4 text-gray-700 bg-white dark:bg-gray-900 dark:text-gray-300"
          >
            <option className='dark:bg-gray-800' value="">Select the reason ........</option>
            {reasons.map((reason) => (
              <option className='dark:bg-gray-800' key={reason} value={reason}>
                {reason}
              </option>
            ))}
          </select>
          <button
            onClick={handleSubmit}
            className="w-full px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeclineReasonModal;