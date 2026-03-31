import { useState, useRef, useEffect } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Task } from "@/types/task.type";
import KanbanTask from "./KanbanTask";
import {
    SortableContext,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { motion } from "framer-motion";
import { useDeleteColumn, useUpdateColumn } from "@/lib/actions/kanban.actions";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { useSearchParams } from "react-router-dom";
import AddModal from "@rofodio/ui/add-modal";
import { useDisclosure } from "@heroui/react";
import AddTask, { AddTaskFormRef } from "@/components/client/Task/AddTask";

interface KanbanColumnProps {
    kanbanId: string;
    id: string;
    title: string;
    tasks: Task[];
    isPending?: boolean;
    onTaskClick: (task: Task) => void;
    onUpdateColumn?: (id: string, newTitle: string) => void;
    onDeleteColumn?: (id: string) => void;
}

const KanbanColumn = ({
    kanbanId,
    id,
    title,
    tasks,
    isPending = false,
    onTaskClick,
    onUpdateColumn,
    onDeleteColumn,
}: KanbanColumnProps) => {
    const [searchParams] = useSearchParams();
    const owner = searchParams.get("id");
    const type = searchParams.get("type");
    // for add task modal
    const { isOpen, onOpen, onClose } = useDisclosure();
    const formRef = useRef<AddTaskFormRef>(null);
    const [isAddTaskPending, setIsAddTaskPending] = useState(false);

    // State for editing column title
    const [isEditing, setIsEditing] = useState(false);
    const [editedTitle, setEditedTitle] = useState(title);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteCountdown, setDeleteCountdown] = useState(2);
    const deleteTimerRef = useRef<NodeJS.Timeout | null>(null);
    const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({
        id,
        data: {
            type: "column",
            tasks,
        },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    // @Queries
    const { updateColumn } = useUpdateColumn({
        kanbanId,
        columnId: id,
        owner: owner || "",
    });
    const { deleteColumn } = useDeleteColumn({
        kanbanId,
        columnId: id,
        owner: owner || "",
    });

    // submit form
    const handleSubmitForm = () => {
        formRef.current?.submitForm();
    };

    // Focus input when editing starts and notify parent component
    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    // Temporarily disable drag listeners when editing
    const columnListeners = isEditing ? {} : listeners;

    // Handle double click on title to edit
    const handleTitleDoubleClick = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent drag from starting
        setIsEditing(true);
    };

    // Handle input change
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setEditedTitle(e.target.value);
    };

    // Handle input blur (save changes)
    const handleInputBlur = () => {
        handleSaveTitle();
    };

    // Handle key press in input
    const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        // Prevent event propagation to stop DndKit from capturing arrow key events
        e.stopPropagation();

        if (e.key === "Enter") {
            handleSaveTitle();
        } else if (e.key === "Escape") {
            setEditedTitle(title);
            setIsEditing(false);
        }

        // Prevent default behavior for arrow keys to avoid column movement
        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
            // Don't prevent default for left/right within text to allow cursor movement
            const input = e.currentTarget;
            const cursorAtStart = input.selectionStart === 0;
            const cursorAtEnd = input.selectionEnd === input.value.length;

            // Only prevent default if trying to arrow beyond the boundaries of the input
            if (
                (e.key === "ArrowLeft" && cursorAtStart) ||
                (e.key === "ArrowRight" && cursorAtEnd) ||
                e.key === "ArrowUp" ||
                e.key === "ArrowDown"
            ) {
                e.preventDefault();
            }
        }
    };

    // Save the edited title
    const handleSaveTitle = () => {
        if (editedTitle.trim() !== "" && editedTitle !== title) {
            // Backend integration placeholder
            console.log("Backend -> Update column", id, editedTitle);
            try {
                updateColumn({
                    title: editedTitle,
                    isDefault: true,
                });
            } catch (error) {
                showErrorToast(error);
            }

            if (onUpdateColumn) {
                onUpdateColumn(id, editedTitle);
            }
        } else {
            setEditedTitle(title);
        }
        setIsEditing(false);
    };

    // Handle delete button click
    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        startDeleteCountdown();
    };

    // Start delete countdown
    const startDeleteCountdown = () => {
        setIsDeleting(true);
        setDeleteCountdown(2);

        // Start countdown timer
        countdownTimerRef.current = setInterval(() => {
            setDeleteCountdown((prev) => {
                if (prev <= 1) {
                    // Time's up, delete the column
                    handleDeleteConfirm();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        // Set main deletion timer
        deleteTimerRef.current = setTimeout(() => {
            handleDeleteConfirm();
        }, 2000);
    };

    // Cancel delete countdown
    const cancelDelete = () => {
        setIsDeleting(false);
        setDeleteCountdown(2);

        if (deleteTimerRef.current) {
            clearTimeout(deleteTimerRef.current);
            deleteTimerRef.current = null;
        }

        if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
            countdownTimerRef.current = null;
        }
    };

    // Handle delete confirmation
    const handleDeleteConfirm = () => {
        if (onDeleteColumn) {
            onDeleteColumn(id);
        }

        // Clean up timers
        cancelDelete();
    };

    // Cleanup timers on unmount
    useEffect(() => {
        return () => {
            if (deleteTimerRef.current) {
                clearTimeout(deleteTimerRef.current);
            }
            if (countdownTimerRef.current) {
                clearInterval(countdownTimerRef.current);
            }
        };
    }, []);

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`flex flex-col w-[300px] min-w-[300px] min-h-[70vh] backdrop-blur-sm rounded-xl shadow-lg border overflow-hidden transition-all duration-200 ${isPending
                ? "bg-gray-100/80 dark:bg-gray-700/50 border-gray-300/50 dark:border-gray-600/50 opacity-75 pointer-events-none"
                : "bg-white dark:bg-gray-800/90 border-gray-200 dark:border-gray-700/50 hover:shadow-xl"
                }`}
            {...(isPending ? {} : attributes)}
        >
            {/* Column Header */}
            <div
                className={`p-4 font-medium flex items-center justify-between border-b border-gray-200 dark:border-gray-700/50 ${isDeleting ? "cursor-default bg-red-50/80 dark:bg-red-900/20" :
                    isEditing ? "cursor-default bg-gray-50/80 dark:bg-gray-800/60" :
                        "cursor-grab bg-gray-50/80 dark:bg-gray-800/60"
                    } w-full backdrop-blur-sm transition-colors duration-200`}
                {...(isDeleting ? {} : columnListeners)}
            >
                {isDeleting ? (
                    // Delete countdown UI
                    <div className="flex items-center justify-between w-full">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center text-white text-xs font-bold animate-pulse">
                                    {deleteCountdown}
                                </div>
                                <span className="text-red-600 dark:text-red-400 text-sm font-medium">
                                    Deleting "{title}"...
                                </span>
                            </div>
                        </div>
                        <button
                            onClick={cancelDelete}
                            className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white text-xs rounded-md transition-colors duration-200 font-medium"
                        >
                            Undo
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center gap-2">
                            {isEditing ? (
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={editedTitle}
                                    onChange={handleInputChange}
                                    onBlur={handleInputBlur}
                                    onKeyDown={handleInputKeyDown}
                                    className={`px-3 py-1 rounded-full text-xs font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400`}
                                    onClick={(e) => e.stopPropagation()}
                                    style={{ minWidth: "80px" }}
                                />
                            ) : (
                                <span
                                    className={`px-3 py-1 rounded-full text-xs font-medium shadow-sm cursor-text`}
                                    onDoubleClick={handleTitleDoubleClick}
                                >
                                    {title}
                                </span>
                            )}
                            <span className="text-gray-500 dark:text-gray-400 text-sm bg-white/90 dark:bg-gray-700/80 px-2 py-0.5 rounded-full shadow-sm">
                                {tasks.length}
                            </span>
                        </div>

                        <div className="flex items-center">
                            {/* Delete column button */}
                            <button
                                className={`p-1.5 rounded-md ${tasks.length > 0
                                    ? "text-gray-300 dark:text-gray-600 cursor-not-allowed"
                                    : "text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700/50"
                                    } transition-colors`}
                                onClick={tasks.length > 0 ? undefined : handleDeleteClick}
                                disabled={tasks.length > 0}
                                title={tasks.length > 0 ? "Cannot delete column with tasks" : "Delete column"}
                            >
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
                                >
                                    <path d="M3 6h18"></path>
                                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                                </svg>
                            </button>
                            {/* Add task button  */}
                            <button
                                className="p-1.5 rounded-md text-gray-400 hover:text-blue-500 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                                onClick={onOpen}
                                title="Add task"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-briefcase-business-icon lucide-briefcase-business"><path d="M12 12h.01" /><path d="M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" /><path d="M22 13a18.15 18.15 0 0 1-20 0" /><rect width="20" height="14" x="2" y="6" rx="2" /></svg>
                            </button>
                        </div>
                    </>
                )}
            </div>

            {isOpen && <AddModal
                isOpen={isOpen}
                onClose={onClose}
                onSave={handleSubmitForm}
                title={`Add Task`}
                size="lg"
                isLoading={isAddTaskPending}
                cancelButtonText="Cancel"
            >
                <AddTask
                    ref={formRef}
                    jobID={type === "job" ? owner ?? undefined : undefined}
                    projectID={type === "project" ? owner ?? undefined : undefined}
                    kanbanColumn={id}
                    onClose={onClose}
                    onPendingChange={setIsAddTaskPending}
                />
            </AddModal>}
            {/* Tasks Container */}
            <div className="p-4 flex-1 overflow-y-auto max-h-[calc(100vh-200px)]">
                <SortableContext
                    items={tasks.map((task) => task.id)}
                    strategy={verticalListSortingStrategy}
                >
                    <motion.div
                        className="space-y-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        {tasks.length > 0 ? (
                            tasks.map((task) => (
                                <KanbanTask
                                    key={task.id}
                                    task={task}
                                    onClick={() => onTaskClick(task)}
                                />
                            ))
                        ) : (
                            <div className="text-center py-10 px-4 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg">
                                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium mb-1">
                                    No tasks
                                </p>
                                <p className="text-gray-400 dark:text-gray-500 text-xs">
                                    Drag tasks here
                                </p>
                            </div>
                        )}
                    </motion.div>
                </SortableContext>
            </div>
        </div>
    );
};

export default KanbanColumn;
