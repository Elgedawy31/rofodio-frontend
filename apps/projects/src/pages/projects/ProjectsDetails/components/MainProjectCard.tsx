import DeleteModal from "@rofodio/ui/del-modal";
import CardContainer from "@rofodio/ui/card-container";
import UniPhotoGallery from "@/components/client/UniPhotoGallery/UniPhotoGallery";
import { Card, CardBody, Divider } from "@heroui/react";
import {
    MapPin,
    Clock,
    Building2,
    DollarSign,
    Home,
    Users,
    Pencil,
    Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDeleteProject, useProject } from "@/lib/actions/projects.actions";
import { Project } from "@/types/project.type";
import { Icon } from "@/utils/iconUtils";
import { mainPath } from "@/types/constants";
import { FaRegImage } from "react-icons/fa";

interface MainProjectCardProps {
    project: Project;
}
type MediaItem = {
    id: string;
    name: string;
    size: number;
    createdAt: string;
    updatedAt: string;
    url: string;
    tags: string[] | null;
};
function MainProjectCard({ project }: MainProjectCardProps) {
    const navigate = useNavigate();
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const { deleteProject, isPending: isDeletePending } = useDeleteProject({
        id: project._id,
    });
    const [photos, setPhotos] = useState<MediaItem[]>([]);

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
        <CardContainer>
            <div className="space-y-4">
                <div>
                    <div className="flex items-center justify-between mb-5">
                        <h1 className="text-xl font-medium text-[#101010] dark:text-white">
                            {project?.name}
                        </h1>
                        <div className="flex gap-2">
                            <div
                                onClick={() =>
                                    navigate(
                                        `${mainPath}/edit/${project?._id}`
                                    )
                                }
                                className="flex items-center justify-center w-6 h-6 bg-[#EBF3FF] hover:bg-gray-100 dark:hover:bg-gray-200 rounded-full cursor-pointer group transition-colors"
                            >
                                <Pencil className="w-4 h-4 text-gray-600 group-hover:scale-[1.1] transition-transform" />
                            </div>
                            <div className="flex items-center justify-center w-6 h-6 bg-[#EBF3FF] hover:bg-gray-100 dark:hover:bg-gray-200 rounded-full cursor-pointer group transition-colors">
                                <Trash2
                                    onClick={() => setIsDeleteOpen(true)}
                                    className="w-4 h-4 text-gray-600 group-hover:scale-[1.1] transition-transform"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col-reverse md:flex-row gap-8">
                        <div className="flex-[2]">
                            {/* Header Info */}
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                                <div className="flex items-center gap-2">
                                    <MapPin className="w-5 h-5 text-[#808081] dark:text-gray-400" />
                                    <span className="text-[#808081] leading-[18px] dark:text-gray-400">
                                        {project?.address?.city || "N/A"},{" "}
                                        {project?.address?.state || "N/A"}
                                    </span>
                                </div>

                                {/* <div className="flex flex-wrap gap-4"> */}
                                <div className="flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-[#808081] dark:text-gray-400" />
                                    <span className="text-[#808081] leading-[18px] dark:text-gray-400">
                                        {new Date(project.startDate).getFullYear()} -{" "}
                                        {new Date(project.estimatedEndDate).getFullYear()}
                                    </span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <Building2 className="w-5 h-5 text-[#808081] dark:text-gray-400" />
                                    <span className="text-[#808081] leading-[18px] dark:text-gray-400">
                                        {project.type}
                                    </span>
                                </div>
                                {/* </div> */}
                            </div>

                            {/* Project Description */}
                            <p className="mb-4  leading-[18px] text-[#101010] dark:text-gray-300">
                                {project.description}
                            </p>
                            {/* tags  */}
                            <div className="flex flex-wrap gap-2 mb-4">
                                {project?.tags?.map((tag) => (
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
                            <Divider className="mb-6 bg-[#E4E5E7]" />
                            {/* Project Details Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {/* Budget */}
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300 leading-[18px]">
                                        <DollarSign className="w-5 h-5" />
                                        <h3>Budget</h3>
                                    </div>
                                    <p className="text-[#101010] dark:text-gray-200 leading-[18px]">
                                        ${project.budget?.toLocaleString()}
                                    </p>
                                </div>

                                {/* Main Contractor */}
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300 leading-[18px]">
                                        <Home className="w-5 h-5" />
                                        <h3>Members</h3>
                                    </div>
                                    <p className="text-[#101010] dark:text-gray-200 leading-[18px]">
                                        {project.teamMembers?.length || "Not Assigned"}{" "}
                                        {project.teamMembers?.length > 1 ? "Members" : "Member"}
                                    </p>
                                </div>

                                {/* Client */}
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center gap-2 text-primary-500 dark:text-primary-300 leading-[18px]">
                                        <Users className="w-5 h-5" />
                                        <h3>Project Manager</h3>
                                    </div>
                                    <p className="text-[#101010] dark:text-gray-200 leading-[18px]">
                                        {project.projectManager &&
                                            project.projectManager?.user?.name?.first?.length > 0
                                            ? `${project.projectManager?.user?.name?.first} ${project.projectManager?.user?.name?.last}`
                                            : "Not Assigned"}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex-1">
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
            </div>
            <DeleteModal
                isOpen={isDeleteOpen}
                onOpenChange={() => setIsDeleteOpen(!isDeleteOpen)}
                onClose={() => {
                    setIsDeleteOpen(false);
                }}
                deleteHandler={() => deleteProject(project._id)}
                isPending={isDeletePending}
                deleteMessage={`Are you sure you want to delete project "${project.name}"?`}
            />
        </CardContainer>
    );
}

export default MainProjectCard;
