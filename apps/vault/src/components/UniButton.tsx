import React from 'react';
import { Loader } from 'lucide-react';

interface UniButtonProps {
  text: string | React.ReactNode;
  onClick?: () => void;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  loading?: boolean;
  disabled?: boolean;
}

const UniButton: React.FC<UniButtonProps> = ({
  text,
  onClick,
  className = "",
  type = "button",
  loading = false,
  disabled = false,
}) => {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`bg-primary px-8 py-2 rounded-full transition-all duration-200 ease-in-out hover:scale-105 flex items-center justify-center hover:opacity-90 active:scale-95 ${className}`}
    >
      {loading ? <Loader className="animate-spin" /> : text}
    </button>
  );
};

export default UniButton;
