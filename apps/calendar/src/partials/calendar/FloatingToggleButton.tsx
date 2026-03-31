import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface FloatingToggleButtonProps {
  isOpen: boolean;
  onClick: () => void;
}

const FloatingToggleButton: React.FC<FloatingToggleButtonProps> = ({ isOpen, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`fixed z-10 top-[4.5rem] transition-all duration-300 ease-in-out
        ${isOpen ? 'right-[355px]' : 'right-5'}
        bg-white dark:bg-gray-800 shadow-md shadow-slate-300 dark:shadow-slate-800 rounded-l-full p-2 
        hover:bg-gray-100 dark:hover:bg-gray-700
        border border-gray-200 dark:border-gray-700
        ${isOpen ? 'border-r-0' : 'border-r rounded-r-full'}`}
      aria-label={isOpen ? 'Hide Events' : 'Show Events'}
    >
      {isOpen ? (
        <ChevronRight className="w-7 h-7 text-gray-600 dark:text-gray-300" />
      ) : (
        <ChevronLeft className="w-7 h-7 text-gray-600 dark:text-gray-300" />
      )}
    </button>
  );
};

export default FloatingToggleButton;