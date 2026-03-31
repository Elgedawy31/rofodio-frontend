import React, { useEffect, useState } from "react";
import {
  ClipboardCheck,
  Users,
  Upload,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import CardContainer from "@rofodio/ui/card-container";
import { useParams } from "react-router-dom";
import { useLogs, Log } from "@/lib/actions/logs.actions";
import UniCard from "@rofodio/ui/uni-card";
import NoDataMsg from "@rofodio/ui/no-data";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { Icon } from "@/utils/iconUtils";
import { formatRelativeTime } from "@/utils/date";

const JobActivity = () => {
  const { id: projectId, jobId } = useParams();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(4);

  const { data: logsData, isPending } = useLogs({
    jobId,
    page: page,
    limit,
  });

  const handlePrevPage = () => {
    if (page >= 2) {
      setPage(page - 1);
    }
  };

  const handleNextPage = () => {
    if (
      logsData &&
      logsData.pagination.currentPage < logsData.pagination.totalPages
    ) {
      setPage(page + 1);
    }
  };

  useEffect(() => {
    if (logsData) {
      // console.log("Job Logs Data:", logsData);
    }
  }, [logsData]);

  const getActivityIcon = (action: string) => {
    const actionLower = action.toLowerCase();
    if (actionLower === "create")
      return (
        <ClipboardCheck className="w-5 h-5 text-primary-700 dark:text-primary-300" />
      );
    if (actionLower === "update")
      return <Upload className="w-5 h-5 text-primary-700 dark:text-primary-300" />;
    if (actionLower === "delete")
      return <Users className="w-5 h-5 text-primary-700 dark:text-primary-300" />;
    return (
      <ClipboardCheck className="w-5 h-5 text-primary-700 dark:text-primary-300" />
    );
  };

  if (isPending) {
    return (
      <CardContainer className="overflow-y-scroll force-h-400">
        <h2 className="text-xl font-semibold text-primary-700 dark:text-primary-300 mb-6">
          Activity Log
        </h2>
        {/* <div>Loading...</div> */}
        <LoadingSpinner />
      </CardContainer>
    );
  }

  return (
    <CardContainer className="force-h-400 !p-4">
      <h2 className="text-xl font-medium text-primary-500 dark:text-primary-300 mb-8">
        Activity Log
      </h2>

      <div className="space-y-6 h-[70%] overflow-y-scroll">
        {logsData?.data && logsData?.data?.length > 0 ? (
          <>
            {logsData?.data.map((activity: Log) => (
              <div key={activity._id} className="flex items-start space-x-2">
                <div className="p-2">
                  {/* {getActivityIcon(activity.action)} */}
                  <Icon
                    name="FaBriefcase"
                    className="w-6 h-6 text-primary-500 dark:text-primary-300"
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-[#101010] dark:text-white font-medium capitalize">
                    {"title" in activity.entity
                      ? activity.entity.title
                      : "No title"}
                  </p>
                  <p className="text-sm text-[#808081] dark:text-gray-400">
                    {formatRelativeTime(activity.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </>
        ) : (
          // <div className="flex items-center justify-center h-48 bg-gray-50 dark:bg-gray-800 rounded-lg">
          //   <p className="text-gray-500 dark:text-gray-400">
          //     No logs available
          //   </p>
          // </div>
          <NoDataMsg title="No logs available" />
        )}
      </div>

      {/* Simple Pagination */}
      {logsData && logsData?.pagination.totalDocs > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Page {page} of {logsData.pagination.totalPages} (
            {logsData.pagination.totalDocs} total activities)
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrevPage}
              disabled={page <= 1 || isPending}
              aria-label="Previous page"
              className={`p-2 rounded-lg ${page <= 1 || isPending
                ? "text-gray-400 dark:text-gray-600"
                : "text-primary-700 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20"
                }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={handleNextPage}
              disabled={
                !logsData ||
                logsData.pagination.currentPage >=
                logsData.pagination.totalPages ||
                isPending
              }
              aria-label="Next page"
              className={`p-2 rounded-lg ${!logsData ||
                logsData.pagination.currentPage >=
                logsData.pagination.totalPages ||
                isPending
                ? "text-gray-400 dark:text-gray-600"
                : "text-primary-700 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20"
                }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </CardContainer>
  );
};

export default JobActivity;
