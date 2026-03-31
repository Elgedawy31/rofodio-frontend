import React, { useEffect, useState } from "react";
import DeleteModal from "@rofodio/ui/del-modal";
import UniPhotoGallery from "@/components/client/UniPhotoGallery/UniPhotoGallery";
import { useDeleteJob } from "@/lib/actions/jobs.actions";
import { Progress } from "@heroui/react";
import { Building2, Clock, MapPin, Pencil, Trash2 } from "lucide-react";
import { FaRegImage } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import CardContainer from "@rofodio/ui/card-container";
import Job from "@/types/job.type";
import { calculatePercentage } from "@/utils/general";
import { Icon } from "@/utils/iconUtils";
import { mainPath } from "@/types/constants";
import toast from "react-hot-toast";

function MainJobCard({ job }: { job: Job }) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const { deleteJob, isPending: isDeleting } = useDeleteJob({
    id: job._id,
    projectId: id,
  });
  const [photos, setPhotos] = useState<any[]>([]);
  const progressId = React.useId();

  useEffect(() => {
    setPhotos(job?.media);
  }, [job]);

  const completedStepsNum = job?.milestone
    ? job?.milestone?.steps?.filter((step) => step.completed === true).length
    : 0;
  return (
    <CardContainer>
      <div className="space-y-4">
        <div className="sm:flex items-center gap-8 ">
          <div className="flex-[2]">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-medium text-[#101010] dark:text-white">
                {job?.title}
              </h1>
              <div className="flex gap-2">
                <div
                  onClick={() =>
                    navigate(
                      `${mainPath}/${id}/jobs/${job?._id}/edit`
                    )
                  }
                  className="flex items-center justify-center w-6 h-6 bg-[#EBF3FF] hover:bg-gray-100 dark:hover:bg-gray-200 rounded-full transition-colors cursor-pointer"
                >
                  <Pencil className="w-4 h-4 text-gray-600 group-hover:scale-[1.1] transition-transform" />
                </div>
                <div
                  onClick={() => setIsDeleteOpen(true)}
                  className="flex items-center justify-center w-6 h-6 bg-[#EBF3FF] hover:bg-gray-100 dark:hover:bg-gray-200 rounded-full transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 text-gray-600 group-hover:scale-[1.1] transition-transform" />
                </div>
              </div>
            </div>
            <div className="space-y-6">
              {/* tags  */}
              <div className="flex flex-wrap gap-2 mt-2">
                {job?.tags?.map((tag) => (
                  <div
                    key={tag.name}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm"
                    style={{
                      backgroundColor: tag.bgColor,
                      color: tag.color,
                    }}
                  >
                    {tag.icon && <Icon name={tag.icon} />}
                    {tag.name}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#808081] dark:text-gray-400" />
                <span className="text-[#808081] leading-[18px] dark:text-gray-400">
                  {/* {new Date(job.startDate).getFullYear()} -{" "}
                  {new Date(job.estimatedEndDate).getFullYear()} */}
                  {job?.startDate?.split("T")[0]} -{" "}
                  {job?.estimatedEndDate?.split("T")[0]}
                </span>
              </div>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div className="flex items-center gap-2"></div>
              </div>

              <p className="mb-4  leading-[18px] text-[#101010] dark:text-gray-300">
                {job?.description}
              </p>

              {job?.milestone && <div
                className="space-y-2"
                role="region"
                aria-labelledby={progressId}
              >
                <p id={progressId} className="text-gray-500 dark:text-gray-400">
                  Overall Progress
                </p>
                <Progress
                  size="md"
                  value={calculatePercentage(
                    completedStepsNum,
                    job?.milestone ?
                      job?.milestone?.steps?.length : 1
                  )}
                  className="h-2"
                  aria-label="Overall progress"
                  aria-valuenow={45}
                  aria-valuemin={0}
                  aria-valuemax={100}
                />
                <p className="text-gray-500 dark:text-gray-400">
                  {calculatePercentage(
                    completedStepsNum,
                    job?.milestone ? job?.milestone?.steps?.length : 1
                  )}
                  % Completed
                </p>
              </div>}
            </div>
          </div>
          <div className="mt-4 sm:mt-0 flex-1">
            {photos?.length > 0 ? (
              <UniPhotoGallery
                photos={photos}
                showThumbnails={true}
                thumbnailsPosition="bottom"
                autoPlay={true}
              />
            ) : (
              <div className="flex-1">
                <div className="w-full h-full min-h-[260px] flex items-center justify-center bg-gray-100 dark:bg-gray-600 rounded-lg">
                  <FaRegImage className="w-16 h-16 text-gray-400 dark:text-gray-800" />
                </div>
              </div>
            )}
          </div>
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
          navigate(`${mainPath}/${id}`);
        }}
      />
    </CardContainer>
  );
}

export default MainJobCard;
