import React from "react";

interface CardContainerProps {
  children: React.ReactNode;
  className?: string;
}

const CardContainer: React.FC<CardContainerProps> = ({ children, className = "" }) => {
  return (
    <div
      className={`w-full bg-white dark:bg-gray-800 rounded-3xl shadow-sm px-6 py-6 border-2 border-slate-100 dark:border-slate-700/60 ${className}`}
    >
      {children}
    </div>
  );
};

export default CardContainer;