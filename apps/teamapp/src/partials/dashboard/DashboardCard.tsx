import React from 'react';

interface DashboardCardProps {
  title: string;
  count: number;
  icon: React.ComponentType<any>;
  onClick?: () => void;
  trend?: number;
  description?: string;
  id?: string;
  className?: string;
}

const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  count,
  icon: Icon,
  onClick,
  trend,
  description,
  id,
  className = ""
}) => {
  return (
    <div
      onClick={onClick}
      id={id}
      className={`bg-[#FCFCFD] dark:bg-[#1F2937] rounded-xl group transition-all duration-200 cursor-pointer ${className}`}
    >
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {Icon && (
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 dark:bg-primary-900 shrink-0">
                <Icon className="w-5 h-5 text-primary-600 dark:text-primary-400" />
              </div>
            )}
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {title}
            </h3>
          </div>
          {/* {trend !== undefined && (
            <div 
              className={`text-sm font-medium ${
                trend >= 0 
                  ? 'text-emerald-500 dark:text-emerald-400' 
                  : 'text-red-500 dark:text-red-400'
              }`}
            >
              {trend > 0 ? '+' : ''}{trend}%
            </div>
          )} */}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 pt-0">
        <div className="flex items-baseline space-x-3">
          <div className="text-3xl font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-600 transition-colors">
            {count.toString()}
          </div>
          {description && (
            <div className="text-sm text-slate-500 dark:text-slate-400">
              {description}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardCard;
