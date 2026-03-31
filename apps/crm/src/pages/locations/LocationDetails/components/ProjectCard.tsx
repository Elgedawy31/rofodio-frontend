import CardContainer from "@rofodio/ui/card-container";
import { Project } from "@/types/project.type";
import { Calendar, CalendarClock, DollarSign, LayoutDashboard, MapPin, Square } from "lucide-react";

interface ProjectCardProps {
  project: Project;
}

function ProjectCard({ project }: ProjectCardProps) {

  return (
    <CardContainer className=" shadow-sm">
      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between p-3">
            <h1 className="text-lg font-semibold">{project?.name}</h1>
            {/* <div className={`px-3 py-1 rounded-full text-sm w-fit bg-primary-50 text-primary-600`}>
              {project?.status?.replace("_", " ").toUpperCase()}
            </div> */}
          </div>
          <p className="mb-5 font-semibold text-medium p-3">{project?.description}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 p-4 gap-6">
            {/* Location */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300">
                <MapPin className="w-5 h-5" />
                <h2 className="font-semibold">Location</h2>
              </div>
              <p className="ml-7 text-gray-700 dark:text-gray-400">{project?.location?.name}</p>
            </div>

            {/* Total Area */}
            <div className="flex flex-col lg:items-center items-start lg:text-center text-left gap-2">
              <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300">
                <Square className="w-5 h-5" />
                <h2 className="font-semibold">Total Area</h2>
              </div>
              <p className="ml-7 text-gray-700 dark:text-gray-400">{project?.totalArea}</p>
            </div>

            {/* Project Type */}
            <div className="flex flex-col lg:items-end items-start gap-2">
              <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300">
                <LayoutDashboard className="w-5 h-5" />
                <h2 className="font-semibold">Project type</h2>
              </div>
              <p className="ml-7 text-gray-700 dark:text-gray-400 capitalize">{project?.type}</p>
            </div>

            {/* Budget */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300">
                <DollarSign className="w-5 h-5" />
                <h2 className="font-semibold">Budget</h2>
              </div>
              <p className="ml-7 text-gray-700 dark:text-gray-400">${project?.budget?.toLocaleString()}</p>
            </div>

            {/* Start Date */}
            <div className="flex flex-col lg:items-center items-start lg:text-center text-left gap-2">
              <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300">
                <Calendar className="w-5 h-5" />
                <h2 className="font-semibold">Start date</h2>
              </div>
              <p className="ml-7 text-gray-700 dark:text-gray-400">
                {new Date(project?.startDate)?.toLocaleDateString()}
              </p>
            </div>

            {/* Estimated Ending Date */}
            <div className="flex flex-col lg:items-end items-start gap-2">
              <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300">
                <CalendarClock className="w-5 h-5" />
                <h2 className="font-semibold">Estimated ending date</h2>
              </div>
              <p className="ml-7 text-gray-700 dark:text-gray-400">{new Date(project?.estimatedEndDate).toLocaleDateString()}</p>
            </div>
          </div>
        </div>
      </div>
    </CardContainer>
  );
}

export default ProjectCard;
