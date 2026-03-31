import React from "react";

interface ProjectCardProps {
  type: string;
  currentMonthProjects: number;
  total: number;
}

const ProjectCard: React.FC<ProjectCardProps> = ({
  type,
  currentMonthProjects,
  total,
}) => {


  return (
    <div className="col-span-12 sm:col-span-6 xl:col-span-3">
      <div className={`bg-[#FCFCFD] dark:bg-[#1F2937] rounded-xl p-6`}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <div
              className={`w-2 h-2 shrink-0 rounded-full dark:bg-gray-500 bg-gray-600`}
            ></div>
            <h3 className="capitalize text-lg font-semibold text-slate-800 dark:text-slate-100">
              {type} projects
            </h3>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-4">
            <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">
              This Month
            </div>
            <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              {currentMonthProjects ?? '0'}
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-slate-700 rounded-lg p-4">
            <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">
              Total
            </div>
            <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              {total ?? '0'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
