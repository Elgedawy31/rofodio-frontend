import UniCard from "@rofodio/ui/uni-card";
import { formatRelativeTime } from "@/utils/date";
import { Clock } from "lucide-react";
import React from "react";
import { Activity } from "./ProjectLogsContent";

const ActivityCard = ({ activity }: { activity: Activity }) => {
  return (
    <UniCard className="ml-16 w-full">
      <div className="flex justify-between items-center">
        <h3 className="text-xl font-medium text-[#101010] leading-6 dark:text-white">
          {activity.title}
        </h3>
        <div className="flex items-center text-gray-500 dark:text-gray-400">
          <Clock className="w-4 h-4 text-primary-500 mr-1" />
          <span className="text-[#101010] dark:text-gray-300 leading-[18px]">
            {formatRelativeTime(activity.time)}
          </span>
        </div>
      </div>

      <p className="mt-4 text-[#101010] leading-[18px] dark:text-gray-300">
        {activity.description}
      </p>
      <div className="mt-3 flex items-center text-[#808081] dark:text-gray-400">
        <span>By: {activity.by}</span>
        <span className="mx-2">•</span>
        <span>Action: {activity.action}</span>
      </div>

      {/* {activity?.tags && activity?.tags?.length > 0 ? (
        <div className="mt-3">
          <div className="flex flex-wrap gap-2">
            {activity?.tags?.map((tag) => (
              <div
                key={tag.name}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm"
                style={{
                  backgroundColor: tag.bgColor,
                  color: tag.color,
                }}
              >
                {tag.name}
              </div>
            ))}
          </div>
        </div>
      ) : null} */}
    </UniCard>
  );
};

export default ActivityCard;
