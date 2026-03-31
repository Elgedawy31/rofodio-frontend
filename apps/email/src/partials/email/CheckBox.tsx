import React from 'react';
import { Check } from 'lucide-react';

interface CheckboxProps {
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  className?: string;
}

const Checkbox: React.FC<CheckboxProps> = ({ checked = false, onChange, className = '' }) => {
  return (
    <button
      onClick={() => onChange?.(!checked)}
      className={`
        relative w-5 h-5 border-2 rounded-sm 
        transition-all duration-200 ease-in-out
        focus:outline-none 
        dark:border-gray-500
        ${checked 
          ? 'bg-primary-500 border-primary-500' 
          : 'dark:border-gray-400 border-gray-400 hover:border-primary-700'
        }
        ${className}
      `}
    >
      <Check 
        size={16}
        className={`
          absolute inset-0 text-white
          transition-transform duration-200 ease-in-out
          ${checked ? 'scale-100' : 'scale-0'}
          m-auto
        `}
      />
    </button>
  );
};

export default Checkbox;