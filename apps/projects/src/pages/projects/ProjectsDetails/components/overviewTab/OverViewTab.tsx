import { Clock, Home, Users } from "lucide-react";
import { Progress } from "@heroui/progress";
import NotesComponent from "./components/NotesComponent";
import UniMap from "@rofodio/ui/uni-map";
import { H1 } from "@rofodio/ui/typography";
import { useProject } from "@/lib/actions/projects.actions";
import { useParams } from "react-router-dom";
import dayjs from "dayjs";
import { calculatePercentage } from "@/utils/general";
function OverViewTab() {
  const { id } = useParams<{ id: string }>();
  const { data: project } = useProject(id || "");

  const completedStepsNum = project?.data?.milestone
    ? project?.data.milestone?.steps?.filter((step) => step.completed === true)
      .length
    : 0;
  return (
    <div className="mt-8">
      <div className="space-y-4">
        <div className=" space-y-6">
          <div className="md:flex items-center gap-8 space-y-4 md:space-y-0">
            <div className="flex-[5]">
              <H1 className="mb-6 text-xl leading-[23px] font-medium text-[#101010] dark:text-gray-200">
                {project?.data?.name}
              </H1>

              <div className="grid grid-cols-2 gap-6">
                {/* Total Jobs */}
                <div className="flex flex-col gap-2 p-2">
                  <div className="flex items-center gap-2 text-primary-700 dark:text-primary-300 font-normal">
                    <Users className="w-5 h-5" />
                    <h3 className="leading-[18px]">Total Jobs</h3>
                  </div>
                  <p className="text-[#101010] dark:text-gray-200 text-medium font-normal">
                    {project?.data?.jobs?.length || 0}
                  </p>
                </div>

                {/* Total Area */}
                <div className="flex flex-col gap-2 p-2">
                  <div className="flex items-center gap-2 text-primary-700 dark:text-primary-300 font-normal">
                    <Home className="w-5 h-5" />
                    <h3 className="leading-[18px]">Total Area</h3>
                  </div>
                  <p className="text-gray-900 dark:text-gray-200 text-medium font-normal">
                    {project?.data?.totalArea}
                  </p>
                </div>

                {/* Start Date */}
                <div className="flex flex-col gap-2 p-2">
                  <div className="flex items-center gap-2 text-primary-700 dark:text-primary-300 font-normal">
                    <Clock className="w-5 h-5" />
                    <h3 className="leading-[18px]">Start date</h3>
                  </div>
                  <p className="text-gray-900 dark:text-gray-200 text-medium font-normal">
                    {/* 12/3/2026 */}
                    {dayjs(project?.data?.startDate).format("DD/MM/YYYY")}
                  </p>
                </div>

                {/* Estimated Ending Date */}
                <div className="flex flex-col gap-2 p-2">
                  <div className="flex items-center gap-2 text-primary-700 dark:text-primary-300 font-normal">
                    <Clock className="w-5 h-5" />
                    <h3 className="leading-[18px]">Estimated ending date</h3>
                  </div>
                  <p className="text-gray-900 dark:text-gray-200 text-medium font-normal">
                    {dayjs(project?.data?.estimatedEndDate).format(
                      "DD/MM/YYYY"
                    )}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex-[3] ">
              <UniMap
                className="h-[200px]"
                coordinates={
                  project?.data?.location?.coords
                    ? {
                      lat: parseFloat(project.data.location.coords.lat),
                      lng: parseFloat(project.data.location.coords.lng),
                    }
                    : undefined
                }
              />
            </div>
          </div>
          <div className="w-full">
            <H1 className="mb-6 text-xl leading-[23px] font-medium text-[#101010] dark:text-gray-200">
              Quick State
            </H1>

            <div className="px-0">
              <div className="space-y-8">
                <div className="space-y-3">
                  <p className="text-gray-600 dark:text-gray-400 text-medium">
                    Overall Progress
                  </p>
                  <Progress
                    size="md"
                    value={calculatePercentage(
                      completedStepsNum,
                      project?.data?.milestone?.steps?.length ?? 1
                    )}
                    className="h-2"
                  />
                  <p className="text-[#808081] leading-[18px] dark:text-gray-400 text-medium">
                    {calculatePercentage(
                      completedStepsNum,
                      project?.data?.milestone ?
                        project?.data?.milestone?.steps?.length : 1
                    )}
                    % Completed
                  </p>
                </div>

                <div className="space-y-3">
                  <p className="text-[#808081] leading-[18px] dark:text-gray-400 text-medium">
                    Budget Progress
                  </p>
                  <Progress
                    size="md"
                    value={
                      project?.data?.accounting
                        ? calculatePercentage(
                          project?.data.accounting.received,
                          project?.data.accounting.contract ?? 1
                        )
                        : 0
                    }
                    className="h-2"
                    color="success"
                  />
                  <p className="text-[#808081] leading-[18px] dark:text-gray-400 text-medium">
                    {project?.data?.accounting
                      ? calculatePercentage(
                        project?.data.accounting.received,
                        project?.data.accounting.contract
                      )
                      : 0}
                    % Utilization
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="!mt-10">
            <NotesComponent />
          </div>
        </div>
      </div>
    </div>
  );
}

export default OverViewTab;
