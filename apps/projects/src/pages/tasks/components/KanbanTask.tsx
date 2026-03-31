import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Task } from "@/types/task.type";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Eye } from "lucide-react";

interface KanbanTaskProps {
    task: Task;
    onClick?: () => void;
    isDragOverlay?: boolean;
}

const KanbanTask = ({ task, onClick, isDragOverlay = false }: KanbanTaskProps) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
        over,
    } = useSortable({
        id: task.id,
        data: {
            type: "task",
            task,
        },
    });

    // Enhanced styling for dragging state
    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 1000 : 1,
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

    // Format date
    const formatDate = (dateString: string) => {
        try {
            return format(new Date(dateString), "MMM d, yyyy");
        } catch (error) {
            return "Invalid date";
        }
    };

    // Determine the appropriate class names based on whether this is a drag overlay
    const cardClasses = isDragOverlay
        ? "relative bg-white dark:bg-gray-800/80 backdrop-blur-sm p-4 rounded-xl shadow-xl border border-blue-300 dark:border-blue-500/50 cursor-grabbing group"
        : "relative bg-white dark:bg-gray-800/80 backdrop-blur-sm p-4 rounded-xl shadow-md border border-gray-200 dark:border-gray-700/50 cursor-grab hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group";

    return (
        <motion.div
            ref={setNodeRef}
            style={!isDragOverlay ? style : undefined}
            className={cardClasses}
            whileHover={!isDragOverlay ? { scale: 1.02, y: -2 } : undefined}
            whileTap={!isDragOverlay ? { scale: 0.98 } : undefined}
            {...(!isDragOverlay ? attributes : {})}
            {...(!isDragOverlay ? listeners : {})}
            initial={isDragOverlay ? { opacity: 0, scale: 0.8 } : undefined}
            animate={isDragOverlay ? {
                opacity: 1,
                scale: 1.05,
                rotate: 1,
                boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
            } : undefined}
            exit={isDragOverlay ? { opacity: 0, scale: 0.8 } : undefined}
            transition={isDragOverlay ? {
                type: "spring",
                damping: 20,
                stiffness: 300,
                duration: 0.3
            } : undefined}
        >
            {/* Drag handle indicator - only visible when dragging or hovering */}
            {!isDragOverlay && (
                <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-70 transition-opacity duration-200">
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
                        className="text-gray-400 dark:text-gray-500"
                    >
                        <circle cx="9" cy="5" r="1"></circle>
                        <circle cx="9" cy="12" r="1"></circle>
                        <circle cx="9" cy="19" r="1"></circle>
                        <circle cx="15" cy="5" r="1"></circle>
                        <circle cx="15" cy="12" r="1"></circle>
                        <circle cx="15" cy="19" r="1"></circle>
                    </svg>
                </div>
            )}

            {/* Edit button for task details */}
            <div
                className="absolute top-3 right-3 z-50 p-1.5 rounded-full bg-gray-100 dark:bg-gray-700 hover:bg-blue-100 dark:hover:bg-blue-900/30 hover:text-blue-600 dark:hover:text-blue-300 transition-all duration-200 cursor-pointer opacity-80 group-hover:opacity-100 shadow-sm"
                onClick={(e) => {
                    if (isDragOverlay) return;
                    e.stopPropagation();
                    e.preventDefault();
                    // Force a small delay to ensure event propagation is complete
                    setTimeout(() => {
                        if (onClick) onClick();
                    }, 10);
                }}
            >
                <Eye className="w-4" />
            </div>
            {/* Task Title */}
            <h3 className="font-medium text-gray-900 dark:text-white mb-1 line-clamp-2 pl-5">
                {task.title}
            </h3>

            {/* Task Metadata */}
            <div className="mt-2 pt-3 border-t border-gray-100 dark:border-gray-700/50">
                <div className="flex flex-wrap gap-2 mb-3">
                    <span
                        className={`px-2 py-1 rounded-md text-xs font-medium ${getPriorityColor(
                            task.priority
                        )} shadow-sm`}
                    >
                        {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                    </span>

                    <span className="px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 dark:bg-gray-700/80 dark:text-gray-300 shadow-sm flex items-center gap-1">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="10"
                            height="10"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                        {formatDate(task.startDate).split(" ")[0]} -{" "}
                        {formatDate(task.endDate).split(" ")[0]}
                    </span>
                </div>

                <div className="flex justify-between items-center mt-1">
                    {/* Project/Job Tag */}
                    {task.job && (
                        <div className="px-2 py-1 rounded-md text-xs font-medium bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 shadow-sm truncate max-w-[120px]">
                            {task.job.title}
                        </div>
                    )}

                    {/* Team Members */}
                    {task.teamMembers && task.teamMembers.length > 0 && (
                        <div className="flex justify-end">
                            <div className="flex -space-x-2 overflow-hidden">
                                {task.teamMembers.slice(0, 3).map((member, index) => (
                                    <div
                                        key={index}
                                        className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 dark:from-blue-600 dark:to-blue-800 flex items-center justify-center text-[10px] font-medium text-white border-2 border-white dark:border-gray-800 shadow-sm"
                                        title={member.user?.name?.first || "Team Member"}
                                    >
                                        {member.user?.name?.first?.[0] || "U"}
                                    </div>
                                ))}
                                {task.teamMembers.length > 3 && (
                                    <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-[10px] font-medium text-gray-700 dark:text-gray-300 border-2 border-white dark:border-gray-800 shadow-sm">
                                        +{task.teamMembers.length - 3}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default KanbanTask;
