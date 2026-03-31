import { useEffect, useState } from "react";

import { useParams } from "react-router-dom";
import { useLogs, type Log } from "@/lib/actions/logs.actions";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { Project } from "@/types/project.type";

import { Task } from "@/types/task.type";
import { Tag } from "@/types/tags.types";
import { Icon } from "@/utils/iconUtils";
import NoDataMsg from "@rofodio/ui/no-data";
import UniPagination from "@rofodio/ui/uni-pagination";
import ActivityCard from "./ActivityCard";
import Job from "@/types/job.type";

export interface Activity {
  id: string;
  title: string;
  description: string;
  by: string;
  action: string;
  time: string;
  tags?: Tag[];
  icon: string;
}

const ProjectLogsContent = () => {
  const { id } = useParams();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(5);

  const { data: logsData, isPending } = useLogs({
    projectId: id || "",
    page,
    limit,
  });

  useEffect(() => {
    if (logsData) {
      // console.log("Logs Data:", logsData);
    }
  }, [logsData]);

  if (isPending) {
    return <LoadingSpinner />;
  }

  const mapLogToActivity = (log: Log): Activity => {
    switch (log.entityType) {
      case "Project": {
        const project = log.entity
          ? (log.entity as Project)
          : { name: "", description: "" };
        return {
          id: log._id,
          title: project.name,
          description: project.description,
          by: log.userId.fullName,
          action: log.action,
          time: log.createdAt,
          tags:
            log.action === "create" && "tags" in project ? project.tags : [],
          icon: "FaProjectDiagram",
        };
      }
      case "Job": {
        const job = log.entity
          ? (log.entity as unknown as Job)
          : { title: "", description: "" };
        return {
          id: log._id,
          title: job.title,
          description: job.description,
          by: log.userId.fullName,
          action: log.action,
          time: log.createdAt,
          tags: log.action === "create" && "tags" in job ? job.tags : [],
          icon: "FaBriefcase",
        };
      }
      case "Task": {
        const task = log.entity && (log.entity as Task);

        return {
          id: log._id,
          title: task.title,
          description: task.description,
          by: log.userId.fullName,
          action: log.action,
          time: log.createdAt,
          icon: "FaClipboardList",
        };
      }
      default: {
        return {
          id: log._id,
          title: log.action,
          description: "",
          by: "System",
          action: log.action,
          time: log.createdAt,
          icon: "ClipboardCheck",
        };
      }
    }
  };

  const activities = logsData?.data
    ? logsData?.data?.map(mapLogToActivity)
    : [];
  if (isPending) return <LoadingSpinner />;
  if (!isPending && !activities.length) return <NoDataMsg />;

  return (
    <>
      <div className="relative">
        {/* Vertical Line */}
        <div className="absolute left-5 top-0 bottom-0 w-px bg-[#E4E5E7] dark:bg-gray-700" />

        {/* Activity Items */}
        <div className="space-y-4">
          {activities.map((activity) => (
            <div key={activity.id} className="relative flex items-center">
              {/* Icon Circle */}
              <div className="absolute left-0 z-10">
                <div className="w-10 h-10 bg-primary-700 dark:bg-primary-600 rounded-full flex items-center justify-center">
                  <Icon name={activity.icon} className="w-5 h-5 text-white" />
                </div>
              </div>
              {/* Content Card */}
              <ActivityCard activity={activity} />
            </div>
          ))}
        </div>
      </div>
      {logsData?.pagination?.totalPages &&
        logsData?.pagination.totalPages >= 1 ? (
        <div className="mt-4">
          <UniPagination
            paginationMeta={logsData?.pagination}
            onPageChange={setPage}
            onLimitChange={setLimit}
            showLimitControl={true}
            className="justify-between"
          />
        </div>
      ) : null}
    </>
  );
};

export default ProjectLogsContent;
