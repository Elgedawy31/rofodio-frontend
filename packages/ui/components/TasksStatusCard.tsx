import React from "react";

interface TasksStatusCardProps {
  status: "pending" | "inProgress" | "onHold" | "completed" | "cancelled";
  currentMonthTasksCount: number;
  handleCardClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
  isProfileCard?: boolean;

}

const TasksStatusCard: React.FC<TasksStatusCardProps> = ({
  status,
  currentMonthTasksCount,
  handleCardClick = () => { },
  isProfileCard = false,
}) => {



  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      inProgress: "bg-green-400 text-green-800",
      onHold: "bg-yellow-400 text-yellow-800",
      cancelled: "bg-red-400 text-red-800",
      completed: "bg-blue-400 text-blue-800",
      pending: "bg-gray-400 text-gray-800",
    };
    return colors[status] || "bg-gray-400 text-gray-800";
  };

  return (
    <div className="w-full">
      <div onClick={handleCardClick}
        role="button"
        tabIndex={0} className={`bg-[#FCFCFD] dark:bg-[#1F2937]  rounded-xl ${isProfileCard ? 'p-2 h-42' : 'p-6'}  `}>
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
          <div className="flex items-center space-x-2 flex-1 min-w-[200px] flex-wrap">
            <div
              className={`w-2 h-2 shrink-0 rounded-full ${getStatusColor(
                status
              )}`}
            ></div>
            <h3 className="capitalize text-lg font-semibold text-slate-800 dark:text-slate-100 break-words">
              {status} {!isProfileCard && "Tasks"}
            </h3>
          </div>
        </div>

        {/* Statistics */}
        <div className="flex justify-center">
          <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-4 w-full">
            <div className={`text-sm text-slate-500 dark:text-slate-400 mb-1 ${isProfileCard ? 'text-center' : ''}`}>
              Total
            </div>
            <div className={`text-2xl font-bold text-slate-800 dark:text-slate-100 ${isProfileCard ? 'text-center' : ''}`}>
              {currentMonthTasksCount ?? "0"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TasksStatusCard;
