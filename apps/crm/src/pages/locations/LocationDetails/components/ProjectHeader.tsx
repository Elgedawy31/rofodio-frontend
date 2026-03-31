import React from "react";
import { LineChart, AlignLeft, ArrowUpDown } from "lucide-react";

const ProjectHeader = () => {
  return (
    <header className="w-full  px-4 py-3 flex items-center justify-between">
      {/* Left side - Title and Icon */}
      <div className="flex items-center gap-2">
        <div className=" p-2 rounded-lg">
          <LineChart className="w-5 h-5 text-gray-700 dark:text-gray-400" />
        </div>
        <h1 className="text-xl font-semibold text-gray-900  dark:text-gray-300">
          Projects
        </h1>
        {/* <div
          className={`px-3 py-1 rounded-full text-sm w-fit
              : "bg-primary-50 text-primary-600"
          `}
        >
          In Progress
        </div> */}
      </div>

      {/* Right side - Action Icons */}
      {/* <div className="flex items-center gap-3">
        <button className="p-2 bg-primary-50 hover:bg-primary-100 rounded-full transition-colors">
          <AlignLeft className="w-5 h-5 text-gray-600" />
        </button>
        <button className="p-2 bg-primary-50 hover:bg-primary-100 rounded-full transition-colors">
          <ArrowUpDown className="w-5 h-5 text-gray-600" />
        </button>
      </div> */}
    </header>
  );
};

export default ProjectHeader;
