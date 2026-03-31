import React, { useEffect } from 'react';
import { CheckCheck } from 'lucide-react';

interface SuccessModalProps {
    isOpen: boolean;
    onClose: ()=> void
}
const SuccessModal: React.FC<SuccessModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-25 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-gray-800 rounded-2xl py-10 px-24 flex flex-col items-center gap-4  mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-teal-500">
          <CheckCheck size={48} strokeWidth={3} />
        </div>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Your message is sent
        </h2>
      </div>
    </div>
  );
};

export default SuccessModal;