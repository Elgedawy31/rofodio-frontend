import { Modal, ModalContent } from "@heroui/react";
import { useEffect } from "react";
import { Task } from "@/types/task.type";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
    Calendar,
    Clock,
    Tag,
    Users,
    X,
    Briefcase,
    Building,
} from "lucide-react";

interface KanbanTaskModalProps {
    task: Task;
    isOpen: boolean;
    onClose: () => void;
}

const KanbanTaskModal = ({ task, isOpen, onClose }: KanbanTaskModalProps) => {
    // Format date
    const formatDate = (dateString: string) => {
        try {
            return format(new Date(dateString), "MMMM d, yyyy");
        } catch (error) {
            return "Invalid date";
        }
    };

    // Get priority color
    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case "low":
                return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
            case "medium":
                return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300";
            case "high":
                return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
            default:
                return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
        }
    };

    // Get status color
    const getStatusColor = (status: string) => {
        switch (status) {
            case "pending":
                return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
            case "inProgress":
                return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300";
            case "onHold":
                return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300";
            case "completed":
                return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
            case "cancelled":
                return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
            default:
                return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
        }
    };

    // Log when modal should open
    useEffect(() => {
        if (isOpen) {
            console.log("Modal should be open for task:", task.title);
        }
    }, [isOpen, task]);

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size="lg"
            placement="center"
            classNames={{
                base: "bg-white rounded-lg shadow-lg dark:bg-gray-800 max-h-[81vh] z-50",
                header: "border-b border-gray-200 dark:border-gray-700 px-6 py-4",
                body: "px-6 py-4 overflow-y-auto",
                closeButton: "hidden",
            }}
        >
            <ModalContent>
                {/* Header */}
                <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Task Details
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        {/* Title */}
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                            {task.title}
                        </h2>

                        {/* Status and Priority */}
                        <div className="flex flex-wrap gap-2 mb-4">
                            <span
                                className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                    task.status
                                )}`}
                            >
                                {task.status
                                    .split("-")
                                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                                    .join(" ")}
                            </span>
                            <span
                                className={`px-2.5 py-1 rounded-full text-xs font-medium ${getPriorityColor(
                                    task.priority
                                )}`}
                            >
                                {task.priority.charAt(0).toUpperCase() +
                                    task.priority.slice(1)}{" "}
                                Priority
                            </span>
                        </div>

                        {/* Description */}
                        <div className="mb-6">
                            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Description
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400 whitespace-pre-line">
                                {task.description || "No description provided."}
                            </p>
                        </div>

                        {/* Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Left Column */}
                            <div className="space-y-4">
                                {/* Dates */}
                                <div>
                                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                                        <Calendar className="w-4 h-4 mr-1" />
                                        Timeline
                                    </h3>
                                    <div className="flex flex-col gap-2 text-sm">
                                        <div className="flex items-center">
                                            <span className="text-gray-500 dark:text-gray-400 w-24">
                                                Start Date:
                                            </span>
                                            <span className="text-gray-700 dark:text-gray-300">
                                                {formatDate(task.startDate)}
                                            </span>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="text-gray-500 dark:text-gray-400 w-24">
                                                End Date:
                                            </span>
                                            <span className="text-gray-700 dark:text-gray-300">
                                                {formatDate(task.endDate)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Project */}
                                {task.project && (
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                                            <Building className="w-4 h-4 mr-1" />
                                            Project
                                        </h3>
                                        <div className="text-sm text-gray-700 dark:text-gray-300">
                                            {task.project.name || "N/A"}
                                        </div>
                                    </div>
                                )}

                                {/* Job */}
                                {task.job && (
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                                            <Briefcase className="w-4 h-4 mr-1" />
                                            Job
                                        </h3>
                                        <div className="text-sm text-gray-700 dark:text-gray-300">
                                            {task.job.title || "N/A"}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Right Column */}
                            <div className="space-y-4">
                                {/* Team Members */}
                                {task.teamMembers && task.teamMembers.length > 0 && (
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                                            <Users className="w-4 h-4 mr-1" />
                                            Assigned Team Members
                                        </h3>
                                        <div className="space-y-2">
                                            {task.teamMembers.map((member, index) => (
                                                <div
                                                    key={index}
                                                    className="flex items-center gap-2 text-sm"
                                                >
                                                    <div className="w-6 h-6 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-xs text-gray-700 dark:text-gray-300">
                                                        {member.user?.name?.first?.[0] || "U"}
                                                    </div>
                                                    <span className="text-gray-700 dark:text-gray-300">
                                                        {member.user?.name?.first || ""}{" "}
                                                        {member.user?.name?.last || ""}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Tags */}
                                {task.tags && task.tags.length > 0 && (
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                                            <Tag className="w-4 h-4 mr-1" />
                                            Tags
                                        </h3>
                                        <div className="flex flex-wrap gap-1">
                                            {task.tags.map((tag, index) => (
                                                <span
                                                    key={index}
                                                    className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs"
                                                >
                                                    {tag.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Created/Updated Info */}
                                <div>
                                    <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center">
                                        <Clock className="w-4 h-4 mr-1" />
                                        Activity
                                    </h3>
                                    <div className="flex flex-col gap-1 text-xs text-gray-500 dark:text-gray-400">
                                        <div>
                                            Created: {formatDate(task.createdAt)}
                                        </div>
                                        <div>
                                            Last Updated: {formatDate(task.updatedAt)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </ModalContent>
        </Modal>
    );
};

export default KanbanTaskModal;
