import DeleteModal from "@rofodio/ui/del-modal";
import UniCard from "@rofodio/ui/uni-card";
import { H1 } from "@rofodio/ui/typography";
import { useDeleteJob } from "@/lib/actions/jobs.actions";
import Job from "@/types/job.type";
import { calculatePercentage } from "@/utils/general";
import { Progress } from "@heroui/react";
import { Clock, DollarSign, Pencil, Trash2 } from "lucide-react";
import React from "react";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";

interface JobsTabCardProps {
  job: Job;
}

function JobsTabCard({ job }: JobsTabCardProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const { deleteJob, isPending: isDeleting } = useDeleteJob({
    id: job._id,
    projectId: id,
  });
  const completedStepsNum = job
    ? job?.milestone?.steps?.filter((step) => step.completed === true).length
    : 0;
  return (
    <UniCard>
      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between">
            <H1
              onClick={() => navigate(`jobs/${job._id}`)}
              className="cursor-pointer text-xl leading-[23px] font-medium text-[#101010] dark:text-gray-200 hover:text-primary-700 dark:hover:text-primary-300 hover:scale-[0.98] hover:underline transition-all"
            >
              {job.title}
            </H1>
            <div className="flex gap-2">
              <div
                onClick={() => navigate(`jobs/${job._id}/edit`)}
                className="flex items-center justify-center w-7 h-7 bg-[#EBF3FF] hover:bg-gray-100 dark:hover:bg-gray-200 cursor-pointer group transition-colors rounded-full"
              >
                <Pencil className="w-5 h-5 text-gray-600 group-hover:scale-[1.1] transition-transform" />
              </div>
              <div className="flex items-center justify-center w-7 h-7 bg-[#EBF3FF] hover:bg-gray-100 dark:hover:bg-gray-200 cursor-pointer group transition-colors rounded-full">
                <Trash2
                  onClick={() => setIsDeleteOpen(true)}
                  className="w-5 h-5 text-gray-600 group-hover:scale-[1.1] transition-transform"
                />
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center px-2 h-8 w-fit rounded-lg font-medium text-sm leading-4 bg-primary-100 dark:bg-primary-200 text-primary-700 dark:text-primary-800">
          {job.milestone?.name || "No Milestone"}
        </div>
        <div>
          <div className="space-y-3">
            <p className="text-gray-500 dark:text-gray-400">Overall Progress</p>
            <Progress
              size="md"
              value={calculatePercentage(
                completedStepsNum,
                job?.milestone?.steps?.length ?? 1
              )}
              className="h-2"
            />
            <p className="text-gray-500 dark:text-gray-400">
              {job.milestone?.steps?.filter((step) => step.completed)?.length ||
                0}
              /{job.milestone?.steps?.length || 0} Steps Completed
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Start Date */}
          <div className="flex gap-2">
            <Clock className="w-4 h-4 text-primary-500 dark:text-primary-300" />
            <div className="space-y-2">
              <h3 className="text-primary-500 dark:text-primary-300 leading-[18px]">
                Start date
              </h3>
              <p className="text-[#101010] leading-[18px] dark:text-gray-200 font-normal">
                {new Date(job.startDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Estimated Ending Date */}
          <div className="flex gap-2">
            <Clock className="w-4 h-4 text-primary-500 dark:text-primary-300" />
            <div className="space-y-2">
              <h3 className="text-primary-500 dark:text-primary-300 leading-[18px]">
                Estimated ending date
              </h3>
              <p className="text-[#101010] leading-[18px] dark:text-gray-200 font-normal">
                {new Date(job.estimatedEndDate).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
        {/* Budget */}
        <div className="flex gap-2">
          <DollarSign className="w-4 h-4 text-primary-500 dark:text-primary-300" />
          <div className="space-y-2">
            <h3 className="text-primary-500 dark:text-primary-300 leading-[18px]">
              Budget
            </h3>
            <p className="text-[#101010] leading-[18px] dark:text-gray-200 font-normal">
              ${Number(job.budget).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Description */}
        <div className="p-4">
          <h3 className="text-primary-500 dark:text-primary-300 leading-[18px] mb-2">
            Description
          </h3>
          <p className="text-[#101010] leading-[18px] dark:text-gray-200 font-normal">
            {job.description}
          </p>
        </div>
      </div>

      <DeleteModal
        isOpen={isDeleteOpen}
        onOpenChange={() => setIsDeleteOpen(!isDeleteOpen)}
        onClose={() => {
          setIsDeleteOpen(false);
        }}
        isPending={isDeleting}
        deleteMessage={`Are you sure you want to delete Job "${job.title}"?`}
        deleteHandler={async () => {
          await deleteJob(undefined);
          setIsDeleteOpen(false);
          toast.success("Job deleted successfully")
        }}
      />
    </UniCard>
  );
}

export default JobsTabCard;
