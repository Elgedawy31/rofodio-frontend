import React, { useEffect, useState } from "react";
import { useDeleteProject } from "@/lib/actions/projects.actions";
import {
  Pencil,
  Trash2,
  MapPin,
  Building2,
  Clock,
  BriefcaseBusiness,
  FileText,
} from "lucide-react";
import CardContainer from "@rofodio/ui/card-container";
import avatar from "/avatar.jpg";
import DeleteModal from "@rofodio/ui/del-modal";
import { useNavigate } from "react-router-dom";
import projectImg from "/project-img.jpg";
import UniCard from "@rofodio/ui/uni-card";
import { FaRegImage } from "react-icons/fa";
import { Project } from "@/types/project.type";
import ImagePreviewWrapper from "@/components/client/PreviewImage/ImagePreviewWrapper";

type MediaItem = {
  id: string;
  name: string;
  size: number;
  createdAt: string;
  updatedAt: string;
  url: string;
  tags: string[] | null;
};
interface ProjectCardProps {
  project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const navigate = useNavigate();
  const { deleteProject, isPending: isDeletePending } = useDeleteProject({
    id: project._id,
  });

  const [photos, setPhotos] = useState<MediaItem[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState('');

  // Handle opening image preview
  const handleImageClick = (imageUrl: string) => {
    setPreviewImageUrl(imageUrl);
    setPreviewOpen(true);
  };

  useEffect(() => {
    if (project?.jobs) {
      // Extract media from all jobs
      const mediaFromJobs = project.jobs.reduce(
        (acc: MediaItem[], job: any) => {
          if (job.media && Array.isArray(job.media)) {
            return [...acc, ...job.media];
          }
          return acc;
        },
        []
      );

      setPhotos(mediaFromJobs);
    }
  }, [project]);
  return (
    <UniCard>
      {/* Image Lightbox Preview */}
      <ImagePreviewWrapper
        open={previewOpen}
        setOpen={setPreviewOpen}
        imageUrl={previewImageUrl}
        onLightboxOpen={() => {
          // Tell parent modal to temporarily disable outside click closing
          document.body.classList.add('lightbox-active');
        }}
        onLightboxClose={() => {
          // Re-enable outside click closing
          document.body.classList.remove('lightbox-active');
        }}
      />
      {/* Title and Actions Section */}
      <div className="flex justify-between items-center">
        <h2
          onClick={() => navigate(project._id)}
          className="text-xl font-medium text-[#101010] cursor-pointer hover:underline hover:text-primary-700 dark:text-white dark:hover:text-primary-300 hover:scale-[0.98] transition-all"
        >
          {project?.name}
        </h2>
        <div className="flex gap-2">
          <button className="inline-flex justify-center items-center w-6 h-6 bg-[#EBF3FF] hover:bg-gray-100 dark:hover:bg-gray-200 rounded-full transition-colors">
            <Pencil
              onClick={() => navigate(`edit/${project._id}`)}
              className="w-4 h-4 text-gray-600 "
            />
          </button>
          <button
            onClick={() => setIsDeleteOpen(true)}
            className="inline-flex justify-center items-center w-6 h-6 bg-[#EBF3FF] hover:bg-gray-100 dark:hover:bg-gray-200 rounded-full transition-colors"
          >
            <Trash2 className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Map Section */}
      <div className={`relative gap-4 flex flex-col rounded-[30px] overflow-hidden min-h-[200px] my-4`}>
        {photos.length > 0 ? (
          <div
            className="absolute inset-0 cursor-pointer"
            style={{
              backgroundImage: `url(${photos[0]?.url})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
            onClick={() => handleImageClick(photos[0]?.url)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
            <FaRegImage className="w-16 h-16 text-gray-400 dark:text-gray-600" />
          </div>
        )}
        <div className="flex text-[#101010] dark:text-gray-900 absolute bottom-2 z-10 left-0  justify-center text-center w-full items-center space-x-2 px-2">
          <MapPin className="w-4 h-4" />
          <span className="truncate">
            {project?.address?.city} {project?.address?.state}{" "}
          </span>
        </div>
        <div className="absolute h-[40px] w-full  bg-white/80 dark:bg-gray-200/60 bottom-0 left-0"></div>
      </div>
      <div className="w-[80%] mx-auto">
        <div className="grid sm:grid-cols-2 grid-cols-1 gap-4 mt-4">
          <div className="flex gap-2 items-center">
            <Building2 className="w-4 h-4 text-primary-500 dark:text-primary-300" />
            <span className="text-[#101010] leading-[18px] dark:text-gray-300">
              {project?.type}
            </span>
          </div>

          <div className="flex gap-2 items-center ">
            <Clock className="w-4 h-4 text-primary-500 dark:text-primary-300" />
            <span className="text-[#101010] leading-[18px] dark:text-gray-300">{`${new Date(
              project.startDate
            ).getFullYear()} - ${new Date(
              project.estimatedEndDate
            ).getFullYear()}`}</span>
          </div>
          <div className="flex gap-2 items-center ">
            <BriefcaseBusiness className="w-4 h-4 text-primary-500 dark:text-primary-300" />
            <span className="text-[#101010] leading-[18px] dark:text-gray-300">
              {project.jobs.length || 0} job
            </span>
          </div>

          <div className="flex gap-2 items-center ">
            <FileText className="w-4 h-4 text-primary-500 dark:text-primary-300" />
            <span className="text-[#101010] leading-[18px] dark:text-gray-300">
              ${Number(project.budget).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      <DeleteModal
        isOpen={isDeleteOpen}
        onOpenChange={() => setIsDeleteOpen(!isDeleteOpen)}
        onClose={() => {
          setIsDeleteOpen(false);
        }}
        deleteHandler={() => deleteProject({})}
        isPending={isDeletePending}
        deleteMessage={`Are you sure you want to delete Project "${project.name}"?`}
      />
    </UniCard>
  );
};

export default ProjectCard;
