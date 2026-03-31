import React from 'react';

interface WorkspaceStatsCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  variant: {
    light: string;
    dark: string;
  };
  className?: string;
}

export const WorkspaceStatsCard: React.FC<WorkspaceStatsCardProps> = ({ title, value, icon, variant, className = '' }) => {
  const getIconStyles = () => {
    return 'bg-[#CBCBCB1A] dark:bg-white/10 text-gray-700 dark:text-gray-300';
  };
  return (
    <div
      className={`p-8 rounded-tl-[60px] rounded-br-[60px] flex flex-col items-center justify-center gap-3 border-[#DEE3EC] dark:border-[#2C3E50] border-[0.5px] ${className}`}
      style={
        {
          '--light-bg': variant.light,
          '--dark-bg': variant.dark,
          backgroundColor: 'var(--light-bg)',
        } as React.CSSProperties & { '--light-bg': string; '--dark-bg': string }
      }>
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-full ${getIconStyles()}`}>{icon}</div>
        <p className="text-base font-[500] text-gray-600 dark:text-gray-400 mb-1">{title}</p>
      </div>
      <p className="text-4xl font-bold text-[#14004A] dark:text-[#6B5CA9]">{value}</p>
    </div>
  );
};
