import React from "react";

interface UniCardProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
}

const UniCard: React.FC<UniCardProps> = ({
  children,
  title,
  subtitle,
  className = "",
  onClick,
  hoverable = false,
}) => {

  return (
    <div
      className={`bg-[#FCFCFD] dark:bg-slate-800  
                rounded-3xl border dark:border-gray-600 border-gray-200
                p-4 
                ${hoverable
          ? "hover:shadow-md transition-shadow cursor-pointer"
          : ""
        }
                ${className}
            `}
      onClick={onClick}
    >
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <h3 className="text-lg font-semibold">{title}</h3>}
          {subtitle && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {subtitle}
            </p>
          )}
        </div>
      )}
      {children}
    </div>
  );
};

export default UniCard;