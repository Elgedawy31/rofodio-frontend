import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProjects } from "@rofodio/store/projects-slice";
import { fetchAllProjectTasks, addTaskNotice } from "@rofodio/store/tasks-slice";
import { ChevronDown, ChevronRight, Loader2 } from "lucide-react";
import showToast from "@rofodio/utils/show-toast";

import { addProjectComments } from "@rofodio/store/projects-slice";
import { AppDispatch, RootState } from "@/store/Store";
import { TasksKanbanColumn, Task } from "@rofodio/types/tasksKanban";
const StatusBadge = ({
    status,
}: {
    status: "Pending" | "In Progress" | "On Review" | "Completed";
}) => {
    const colors = {
        Pending:
            "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-500",
        "In Progress":
            "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-500",
        "On Review":
            "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-500",
        Completed:
            "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500",
    };

    return (
        <span
            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${colors[status]}`}
        >
            {status}
        </span>
    );
};

interface AttachModalProps {
    isOpen: boolean;
    onClose: () => void;
    selectedItemToAttach: any;
    floating: boolean;
    modal: boolean;
}
interface SelectedItem {
    id: string;
    type: "task" | "project";
}

export default function AttachModal({
    isOpen,
    onClose,
    selectedItemToAttach,
    floating,
    modal,
}: AttachModalProps) {
    const dispatch = useDispatch<AppDispatch>();
    const [expandedProjectId, setExpandedProjectId] = useState<string | null>(
        null
    );

    const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    const { user } = useSelector((state: RootState) => state.auth);
    const { projects } = useSelector((state: RootState) => state.projects);
    const { tasks } = useSelector((state: RootState) => state.tasks);

    useEffect(() => {
        if (isOpen) {
            dispatch(fetchProjects());
        }
    }, [isOpen, dispatch]);

    const handleProjectClick = async (projectId: string) => {
        // If clicking the same project, collapse it
        if (expandedProjectId === projectId) {
            setExpandedProjectId(null);
            return;
        }

        // If clicking a different project, collapse the previous one and expand the new one
        setExpandedProjectId(projectId);
        dispatch(fetchAllProjectTasks({ id: projectId }));
    };

    const handleSelect = (item: SelectedItem) => {
        setSelectedItem(item);
    };

    const handleSubmit = async () => {
        if (!selectedItem) return;

        setLoading(true);
        try {
            if (selectedItem.type === "task") {
                await dispatch(
                    addTaskNotice({
                        id: selectedItem.id,
                        notice: {
                            user: user?.id || "",
                            content: selectedItemToAttach?.content || "",
                            attachments: selectedItemToAttach?.attachments || [],
                        },
                    })
                ).unwrap();
                showToast("Message attached to task successfully", "success");
            } else if (selectedItem.type === "project") {
                const selectedProject = projects.find((p:any) => p._id === selectedItem.id);
                if (selectedProject) {
                    dispatch(
                        addProjectComments({
                            id: selectedProject?._id,
                            notice: {
                                userId: user?.id,
                                content: selectedItemToAttach?.content,
                                attachments: selectedItemToAttach?.attachments,
                            },
                        })
                    );
                }
            }

            onClose();
            setSelectedItem(null);
        } catch (error: any) {
            showToast(error.message || "Failed to attach message", "error");
        } finally {
            setLoading(false);
        }
    };

    const renderTasks = (columns: TasksKanbanColumn[]) => {
        if (!columns) return null;

        const allTasks = columns.reduce<Task[]>((acc, column) => {
            return acc.concat(
                column.tasks.map((task) => ({
                    ...task,
                    status: column.title as "Pending" | "In Progress" | "On Review" | "Completed",
                }))
            );
        }, []);

        return (
            <div className="space-y-1">
                {allTasks.map((task) => (
                    <div
                        key={task._id}
                        className={`p-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-md transition-colors ${selectedItem?.type === "task" && selectedItem?.id === task._id
                            ? "bg-primary-50 dark:bg-primary-900/20 border-l-4 border-primary-500"
                            : "border-l-4 border-transparent"
                            }`}
                        onClick={() => handleSelect({ type: "task", id: task._id })}
                    >
                        <div className="flex items-center justify-between">
                            <span className="dark:text-gray-300 text-sm line-clamp-1 flex-1 mr-2">
                                {task.title}
                            </span>
                            <StatusBadge status={task.status} />
                        </div>
                    </div>
                ))}
                {!allTasks.length && (
                    <div className="px-2 py-1">
                        <span className="text-xs text-gray-400 dark:text-gray-500 italic">
                            No tasks
                        </span>
                    </div>
                )}
            </div>
        );
    };

    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 bg-black/10 z-50 transition-opacity overflow-x-hidden">
            <div
                className={`overflow-y-scroll custom-scrollbar absolute ${floating ? "top-0" : "bottom-0 max-h-[80%]"
                    }  ${modal ? "w-[80%] mx-auto " : ""
                    } left-0 right-0 bg-white dark:bg-gray-800/95 rounded-t-xl transform transition-transform duration-300 ease-in-out ${isOpen ? "translate-y-0" : "translate-y-full"
                    }`}
            >
                <div className="p-4 overflow-x-hidden">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-semibold dark:text-gray-200">
                            Attach to
                        </h2>
                        <button
                            onClick={onClose}
                            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                        >
                            <svg
                                className="w-6 h-6"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                    </div>

                    <div className="space-y-3">
                        {projects?.map((project:any) => (
                            <div
                                key={project._id}
                                className="border dark:border-gray-700 rounded-lg overflow-hidden"
                            >
                                <div
                                    className={`flex items-center p-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 ${selectedItem?.type === "project" &&
                                        selectedItem?.id === project._id
                                        ? " bg-primary-50 dark:bg-primary-900/20 border-l-4 border-primary-500"
                                        : ""
                                        }`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleSelect({ type: "project", id: project._id });
                                        handleProjectClick(project._id);
                                    }}
                                >
                                    <button className="mr-2 focus:outline-none">
                                        {expandedProjectId === project._id ? (
                                            <ChevronDown className="w-4 h-4 text-gray-500" />
                                        ) : (
                                            <ChevronRight className="w-4 h-4 text-gray-500" />
                                        )}
                                    </button>
                                    <span className="dark:text-gray-200 font-medium">
                                        {project.name}
                                    </span>
                                </div>

                                {expandedProjectId === project._id && (
                                    <div className="ml-6 pr-2 pb-3 border-t dark:border-gray-700">
                                        {renderTasks(tasks?.columns)}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 flex justify-end space-x-2">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={!selectedItem || loading}
                            className={`px-4 py-2 text-sm font-medium text-white rounded-md ${!selectedItem || loading
                                ? "bg-primary-400 cursor-not-allowed"
                                : "bg-primary-600 hover:bg-primary-700"
                                }`}
                        >
                            {loading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                "Attach"
                            )}
                        </button>
                    </div>
                </div>
            </div>

        </div>
    );
}
