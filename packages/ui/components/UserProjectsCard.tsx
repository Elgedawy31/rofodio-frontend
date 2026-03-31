import React from "react";
import { Calendar, ArrowUpRight } from "lucide-react";
import { Project } from "./UiTypes";

interface UserProjectsCardProps {
  projects?: Project[];
  onClick?: (project: Project) => void;
}

const UserProjectsCard: React.FC<UserProjectsCardProps> = ({
  projects = [],
  onClick,
}) => {
  // Create a new array and sort it
  const sortedProjects = [...projects].sort(
    (a: Project, b: Project) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      Completed: "bg-green-500",
      Overdue: "bg-red-500",
      "In Progress": "bg-yellow-500",
      "On Review": "bg-blue-500",
      Pending: "bg-slate-600",
      Ideas: "bg-gray-500",
    };
    return colors[status] || "bg-gray-500";
  };

  const getStatusLightColor = (status: string): string => {
    const colors: Record<string, string> = {
      Completed: "bg-green-100 text-green-800",
      "In Progress": "bg-yellow-100 text-yellow-800",
      Overdue: "bg-red-100 text-red-800",
      "On Review": "bg-blue-100 text-blue-800",
      Pending: "bg-slate-200 text-slate-800",
      Ideas: "bg-gray-100 text-gray-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="col-span-12 md:col-span-6 ">
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg p-6 h-fit">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-slate-500" />
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              Assigned Projects
            </h3>
          </div>
          <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            {sortedProjects.length}
          </div>
        </div>

        {/* Project List */}
        <div className="space-y-4 custom-scrollbar">
          {sortedProjects.map((project) => (
            <div
              key={project._id}
              onClick={() => onClick && onClick(project)}
              className="flex items-start justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2 mb-1">
                  <div
                    className={`w-2 h-2 rounded-full ${getStatusColor(
                      project.status
                    )}`}
                  ></div>
                  <h4 className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                    {project.name}
                  </h4>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${getStatusLightColor(
                      project.status
                    )}`}
                  >
                    {project.status}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(project.deadline).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
            </div>
          ))}
        </div>

        {sortedProjects.length === 0 && (
          <div className="text-center py-6 text-slate-500 dark:text-slate-400">
            No projects assigned
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProjectsCard;
