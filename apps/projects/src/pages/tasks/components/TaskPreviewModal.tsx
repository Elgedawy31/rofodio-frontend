import { useState } from "react";
import { Task } from "@/types/task.type";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@heroui/react";
import UniSkeleton from "@rofodio/ui/uni-skeleton";
import DOMPurify from 'dompurify';
import { decodeHTML } from "@/utils/dom-helpers";
import { useThemeProvider } from "host/theme-context";

interface TaskPreviewModalProps {
    task: Task;
    isOpen: boolean;
    onClose: () => void;
    onEdit: () => void;
}

// Image component with skeleton loading
const ImageWithSkeleton = ({ src, alt, className }: { src: string; alt: string; className?: string }) => {
    const [isLoading, setIsLoading] = useState(true);
    const [hasError, setHasError] = useState(false);

    const handleLoad = () => {
        setIsLoading(false);
    };

    const handleError = () => {
        setIsLoading(false);
        setHasError(true);
    };

    return (
        <div className="relative">
            {isLoading && (
                <UniSkeleton
                    height="200px"
                    width="100%"
                    className="max-w-xs rounded-lg"
                    rounded
                />
            )}
            {!hasError && (
                <img
                    src={src}
                    alt={alt}
                    className={`${className} ${isLoading ? 'opacity-0 absolute inset-0' : 'opacity-100'} transition-opacity duration-200`}
                    onLoad={handleLoad}
                    onError={handleError}
                />
            )}
            {hasError && !isLoading && (
                <div className="max-w-xs h-48 rounded-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center bg-gray-50 dark:bg-gray-800">
                    <div className="text-center p-4">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-gray-400 mx-auto mb-2"
                        >
                            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                            <circle cx="9" cy="9" r="2" />
                            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                        </svg>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Failed to load image</p>
                    </div>
                </div>
            )}
        </div>
    );
};

const TaskPreviewModal = ({ task, isOpen, onClose, onEdit }: TaskPreviewModalProps) => {
    const { currentTheme } = useThemeProvider();
    const [activeTab, setActiveTab] = useState<'overview' | 'activity'>('overview');
    const rawHTML = decodeHTML(task.description || '');
    const safeHTML = DOMPurify.sanitize(rawHTML);

    // Get priority color and icon
    const getPriorityConfig = (priority: string) => {
        switch (priority) {
            case "high":
                return {
                    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800/50",
                    icon: "🔴",
                    label: "High Priority"
                };
            case "medium":
                return {
                    color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800/50",
                    icon: "🟡",
                    label: "Medium Priority"
                };
            case "low":
                return {
                    color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200 dark:border-green-800/50",
                    icon: "🟢",
                    label: "Low Priority"
                };
            default:
                return {
                    color: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700",
                    icon: "⚪",
                    label: "Normal Priority"
                };
        }
    };

    // Get status color and icon
    const getStatusConfig = (status: string) => {
        switch (status) {
            case "completed":
                return {
                    color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 border-green-200 dark:border-green-800/50",
                    icon: "✅",
                    label: "Completed"
                };
            case "inProgress":
                return {
                    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800/50",
                    icon: "🔄",
                    label: "In Progress"
                };
            case "onHold":
                return {
                    color: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 border-orange-200 dark:border-orange-800/50",
                    icon: "⏸️",
                    label: "On Hold"
                };
            case "cancelled":
                return {
                    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800/50",
                    icon: "❌",
                    label: "Cancelled"
                };
            default:
                return {
                    color: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700",
                    icon: "📋",
                    label: "Pending"
                };
        }
    };

    // Format date
    const formatDate = (dateString: string) => {
        try {
            return format(new Date(dateString), "MMM d, yyyy");
        } catch (error) {
            return "Invalid date";
        }
    };

    const priorityConfig = getPriorityConfig(task.priority);
    const statusConfig = getStatusConfig(task.status);

    if (!isOpen) return null;



    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/30 backdrop-blur-sm"
                    onClick={onClose}
                />

                {/* Sidebar Panel */}
                <motion.div
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    className="ml-auto w-full max-w-2xl h-full bg-white dark:bg-gray-900 shadow-2xl overflow-hidden flex flex-col relative z-10"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="sticky top-0 z-20 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between p-6">
                            <div className="flex items-center gap-4 flex-1 min-w-0">
                                {/* Task Type Icon */}
                                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="text-blue-600 dark:text-blue-400"
                                    >
                                        <rect width="16" height="16" x="4" y="4" rx="2" />
                                        <rect width="8" height="2" x="8" y="11" rx="1" />
                                    </svg>
                                </div>

                                {/* Title and ID */}
                                <div className="flex-1 min-w-0">
                                    <h1 className="text-xl font-semibold text-gray-900 dark:text-white truncate">
                                        {task.title}
                                    </h1>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Task #{task._id.slice(-8).toUpperCase()}
                                    </p>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex items-center gap-3">
                                <Button
                                    variant="bordered"
                                    size="sm"
                                    onPress={onEdit}
                                    className="border-blue-200 text-blue-600 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-400 dark:hover:bg-blue-900/20"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="mr-1"
                                    >
                                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                    </svg>
                                    Edit
                                </Button>
                                <button
                                    onClick={onClose}
                                    className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="20"
                                        height="20"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="text-gray-500 dark:text-gray-400"
                                    >
                                        <line x1="18" y1="6" x2="6" y2="18"></line>
                                        <line x1="6" y1="6" x2="18" y2="18"></line>
                                    </svg>
                                </button>
                            </div>
                        </div>

                        {/* Status and Priority Badges */}
                        <div className="px-6 pb-4">
                            <div className="flex items-center gap-3">
                                <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${statusConfig.color}`}>
                                    <span>{statusConfig.icon}</span>
                                    {statusConfig.label}
                                </span>
                                <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border ${priorityConfig.color}`}>
                                    <span>{priorityConfig.icon}</span>
                                    {priorityConfig.label}
                                </span>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="px-6">
                            <div className="flex border-b border-gray-200 dark:border-gray-700">
                                <button
                                    onClick={() => setActiveTab('overview')}
                                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'overview'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                >
                                    Overview
                                </button>
                                <button
                                    onClick={() => setActiveTab('activity')}
                                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === 'activity'
                                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                        }`}
                                >
                                    Activity ({task.notes?.length || 0})
                                </button>
                            </div>
                        </div>
                    </div>
                    {/* Content */}
                    <div className="flex-1 overflow-y-auto">
                        <div className="p-6 space-y-6">
                            {activeTab === 'overview' ? (
                                <div className="space-y-6">
                                    {/* Description */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                            Description
                                        </h3>
                                        <div className="prose prose-sm dark:prose-invert max-w-none">
                                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                                                <div className={`rich-text-content ${currentTheme}`} dangerouslySetInnerHTML={{ __html: safeHTML }} />
                                            </p>
                                        </div>
                                    </div>

                                    {/* Project/Job Information */}
                                    {task.job && (
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                                Associated Job
                                            </h3>
                                            <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-4 border border-indigo-200 dark:border-indigo-800/50">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            width="16"
                                                            height="16"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="2"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round"
                                                            className="text-indigo-600 dark:text-indigo-400"
                                                        >
                                                            <rect width="20" height="14" x="2" y="6" rx="2" />
                                                            <path d="M12 12h.01" />
                                                            <path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
                                                            <path d="M22 13a18.15 18.15 0 0 1-20 0" />
                                                        </svg>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-indigo-900 dark:text-indigo-100">
                                                            {task.job.title}
                                                        </p>
                                                        <p className="text-sm text-indigo-700 dark:text-indigo-300">
                                                            Job Project
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Activity & Notes
                                    </h3>

                                    {task.notes && task.notes.length > 0 ? (
                                        <div className="space-y-4">
                                            {task.notes.map((note, index) => (
                                                <div key={note._id} className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                                                    <div className="flex items-start gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                                                            <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                                                                {typeof note.writer === 'string' && note.writer.length > 0 ? note.writer.charAt(0).toUpperCase() : 'U'}
                                                            </span>
                                                        </div>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="flex items-center gap-2 mb-2">
                                                                <span className="font-medium text-gray-900 dark:text-white">
                                                                    {typeof note.writer === 'string' ? note.writer : 'Unknown User'}
                                                                </span>
                                                                <span className="text-sm text-gray-500 dark:text-gray-400">
                                                                    {formatDate(note.createdAt)}
                                                                </span>
                                                            </div>
                                                            <p className="text-gray-700 dark:text-gray-300">
                                                                {note.note}
                                                            </p>
                                                            {note.image && (
                                                                <div className="mt-3">
                                                                    <ImageWithSkeleton
                                                                        src={note.image}
                                                                        alt="Note attachment"
                                                                        className="max-w-xs rounded-lg border border-gray-200 dark:border-gray-700"
                                                                    />
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8">
                                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="24"
                                                    height="24"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="text-gray-400"
                                                >
                                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                                                </svg>
                                            </div>
                                            <p className="text-gray-500 dark:text-gray-400">No activity yet</p>
                                            <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                                                Notes and comments will appear here
                                            </p>
                                        </div>
                                    )}

                                    {/* Timeline */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                            Timeline
                                        </h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800/50">
                                                <div className="w-8 h-8 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        width="14"
                                                        height="14"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        className="text-green-600 dark:text-green-400"
                                                    >
                                                        <path d="M8 2v4"></path>
                                                        <path d="M16 2v4"></path>
                                                        <rect width="18" height="18" x="3" y="4" rx="2"></rect>
                                                        <path d="M3 10h18"></path>
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                        Start Date
                                                    </p>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                        {formatDate(task.startDate)}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800/50">
                                                <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                                                    <svg
                                                        xmlns="http://www.w3.org/2000/svg"
                                                        width="14"
                                                        height="14"
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        stroke="currentColor"
                                                        strokeWidth="2"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        className="text-red-600 dark:text-red-400"
                                                    >
                                                        <path d="M8 2v4"></path>
                                                        <path d="M16 2v4"></path>
                                                        <rect width="18" height="18" x="3" y="4" rx="2"></rect>
                                                        <path d="M3 10h18"></path>
                                                    </svg>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                        End Date
                                                    </p>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400">
                                                        {formatDate(task.endDate)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Assignees */}
                                    {task.teamMembers && task.teamMembers.length > 0 && (
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                                Assignees ({task.teamMembers.length})
                                            </h3>
                                            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                                                {task.teamMembers.length <= 5 ? (
                                                    <div className="space-y-3">
                                                        {task.teamMembers.map((member, index) => (
                                                            <div key={index} className="flex items-center gap-3">
                                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 dark:from-blue-600 dark:to-blue-800 flex items-center justify-center text-white text-sm font-medium">
                                                                    {member.user?.name?.first?.[0] || 'U'}
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                                        {member.user?.name?.first} {member.user?.name?.last}
                                                                    </p>
                                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                                        Team Member
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <div className="flex flex-wrap gap-2 mb-3">
                                                            {task.teamMembers.slice(0, 8).map((member, index) => (
                                                                <div
                                                                    key={index}
                                                                    className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 dark:from-blue-600 dark:to-blue-800 flex items-center justify-center text-white text-sm font-medium"
                                                                    title={`${member.user?.name?.first} ${member.user?.name?.last}`}
                                                                >
                                                                    {member.user?.name?.first?.[0] || 'U'}
                                                                </div>
                                                            ))}
                                                            {task.teamMembers.length > 8 && (
                                                                <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-600 dark:text-gray-300 text-xs font-medium">
                                                                    +{task.teamMembers.length - 8}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                                            {task.teamMembers.length} team members assigned
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Tags */}
                                    {task.tags && task.tags.length > 0 && (
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                                Tags
                                            </h3>
                                            <div className="flex flex-wrap gap-2">
                                                {task.tags.map((tag, index) => (
                                                    <span
                                                        key={index}
                                                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600"
                                                    >
                                                        {typeof tag === 'string' ? tag : tag.name}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Created/Updated */}
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                            Details
                                        </h3>
                                        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                                            <div className="grid grid-cols-2 gap-4 text-sm">
                                                <div>
                                                    <span className="text-gray-500 dark:text-gray-400">Created</span>
                                                    <p className="text-gray-900 dark:text-white font-medium">
                                                        {formatDate(task.createdAt)}
                                                    </p>
                                                </div>
                                                <div>
                                                    <span className="text-gray-500 dark:text-gray-400">Updated</span>
                                                    <p className="text-gray-900 dark:text-white font-medium">
                                                        {formatDate(task.updatedAt)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Activity Tab with better handling for many notes */}
                            {activeTab === 'activity' && task.notes && task.notes.length > 10 && (
                                <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800/50">
                                    <p className="text-sm text-blue-700 dark:text-blue-300">
                                        📝 This task has {task.notes.length} activity entries. Showing all entries below.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default TaskPreviewModal;
