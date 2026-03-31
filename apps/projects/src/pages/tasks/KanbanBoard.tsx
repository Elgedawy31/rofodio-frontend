import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import KanbanBoardHeader from "./components/KanbanBoardHeader";
import { useSearchParams } from "react-router-dom";
import {
    DndContext,
    DragOverlay,
    closestCenter,
    pointerWithin,
    rectIntersection,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragStartEvent,
    DragEndEvent,
    DragOverEvent,
} from "@dnd-kit/core";
import {
    SortableContext,
    arrayMove,
    sortableKeyboardCoordinates,
    horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToWindowEdges } from "@dnd-kit/modifiers";
import { AnimatePresence } from "framer-motion";

// Components
import KanbanColumn from "./components/KanbanColumn";
import KanbanTask from "./components/KanbanTask";
import KanbanTaskModal from "./components/KanbanTaskModal";
import TaskPreviewModal from "./components/TaskPreviewModal";

// Hooks and Actions
import { useKanban } from "@/lib/actions/kanban.actions";

// Socket Hooks
import { useKanbanSocket } from "@/lib/sockets/kanban-socket.context";
import { useKanbanHandlers, useOptimisticKanbanUpdates } from "@/lib/sockets/use-kanban-handlers";
import { KanbanType } from "@/lib/sockets/kanban-socket.context";

// Types
import { Task } from "@/types/task.type";

// UI Components
import { Button, useDisclosure } from "@heroui/react";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import EditTask, { EditTaskFormRef } from "@/components/client/Task/EditTask";
import FollowUpTask, { FollowUpTaskRef } from "@/pages/tasks/components/EditTaskModal/FollowUpTask";
import AddModal from "@rofodio/ui/add-modal";
import EditTaskTabContent from "./components/EditTaskModal/EditTaskTabContent";
import EditTaskTabs, { TabItem } from "@/pages/tasks/components/EditTaskModal/EditTaskTabs";

const KanbanBoard = () => {
    const [searchParams] = useSearchParams();
    const type = searchParams.get("type");
    const owner = searchParams.get("id");
    const taskFormRef = useRef<EditTaskFormRef>(null);
    const followUpTaskRef = useRef<FollowUpTaskRef>(null);
    const [activeTab, setActiveTab] = useState<'task' | 'followup'>('task');
    // Tab items configuration
    const tabItems: TabItem[] = [
        {
            id: 'task',
            label: 'Task Details',
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="16" height="16" x="4" y="4" rx="2" />
                    <rect width="8" height="2" x="8" y="11" rx="1" />
                </svg>
            )
        },
        {
            id: 'followup',
            label: 'Follow-up Task',
            icon: (
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                </svg>
            )
        }
    ];

    // State
    const {
        isOpen: isEditModalOpen,
        onClose: onCloseEditModal,
        onOpen: onOpenEdit,
        onOpenChange: onOpenEditModalChange,
    } = useDisclosure();
    const [isEditPending, setIsEditPending] = useState(false);
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
    const [columns, setColumns] = useState<{ id: string; name: string; isPending?: boolean }[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [activeTask, setActiveTask] = useState<Task | null>(null);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [connectionRetryCount, setConnectionRetryCount] = useState(0);

    // Scroll indicator state
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);
    const [showScrollHint, setShowScrollHint] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    // REST API hooks
    const { data: kanbanData, isPending } = useKanban({ owner: owner || "" });
    const kanban = kanbanData?.data[0] || [];
    const kanbanId = !Array.isArray(kanban) ? kanban._id || "" : "";

    // Socket connection
    const { kanbanSocket, joinKanbanRoom, leaveKanbanRoom, isConnected } = useKanbanSocket();

    // Socket event handlers
    const [socketKanbanData, setSocketKanbanData] = useState<KanbanType | null>(null);
    const [socketLoading, setSocketLoading] = useState(true);
    const [socketError, setSocketError] = useState<string | null>(null);

    // Set up socket event handlers
    const handlers = useKanbanHandlers(kanbanSocket, kanbanId, {
        onKanbanInit: (data) => {
            setSocketKanbanData(data);
            setSocketLoading(false);
            setConnectionRetryCount(0); // Reset retry count on successful connection

            // Initialize columns and tasks from the Kanban data
            if (data && Array.isArray(data.columns)) {
                // Map columns
                const mappedColumns = data.columns.map((column) => ({
                    id: column._id,
                    name: column.title,
                    order: column.order,
                }));
                setColumns(mappedColumns);

                // Extract and map tasks from all columns
                const allTasks: Task[] = [];
                data.columns.forEach((column) => {
                    if (Array.isArray(column.tasks)) {
                        column.tasks.forEach((task) => {
                            // Create a task object with the necessary properties
                            const taskObj: any = {
                                id: task._id,
                                _id: task._id,
                                columnId: column._id,
                                order: task.order || 0,
                                createdAt: task.createdAt,
                                status: column.title.toLowerCase().replace(/\s+/g, "-") || "pending",
                                notes: task.notes

                            };

                            // Copy other properties from the original task
                            Object.entries(task).forEach(([key, value]) => {
                                taskObj[key] = value;
                            });

                            allTasks.push(taskObj as Task);
                        });
                    }
                });
                setTasks(allTasks);
            }
        },
        onKanbanUpdate: (data) => {
            setSocketKanbanData(data);

            // Update columns from the updated Kanban data
            if (data && Array.isArray(data.columns)) {
                // Map columns - remove pending status as real data is now available
                const mappedColumns = data.columns.map((column) => ({
                    id: column._id,
                    name: column.title,
                    order: column.order,
                    isPending: false,
                }));
                setColumns(mappedColumns);
                const updateSelectedTask = data.columns.flatMap((column) => column.tasks).find((task) => task._id === selectedTask?._id)
                setSelectedTask(updateSelectedTask as React.SetStateAction<Task | null>);
                console.log({ selectedTask, updateSelectedTask })

                // Extract and map tasks from all columns
                const allTasks: Task[] = [];
                data.columns.forEach((column) => {
                    if (Array.isArray(column.tasks)) {
                        column.tasks.forEach((task) => {
                            // Create a task object with the necessary properties
                            const taskObj: any = {
                                id: task._id,
                                columnId: column._id,
                                order: task.order || 0,
                                createdAt: task.createdAt,
                                status: column.title.toLowerCase().replace(/\s+/g, "-") || "pending",
                            };

                            // Copy other properties from the original task
                            Object.entries(task).forEach(([key, value]) => {

                                taskObj[key] = value;

                            });

                            allTasks.push(taskObj as Task);
                        });
                    }
                });
                setTasks(allTasks);
            }
        },
        onError: (errorMsg) => {
            console.error("Kanban socket error:", errorMsg);
            setSocketError(errorMsg);
            setSocketLoading(false);
            setConnectionRetryCount((prev) => prev + 1);
        },
    });

    // Connect to the Kanban room when the component mounts
    useEffect(() => {
        if (kanbanId) {
            joinKanbanRoom(kanbanId);
        }

        // Clean up when the component unmounts
        return () => {
            if (kanbanId) {
                leaveKanbanRoom(kanbanId);
            }
        };
    }, [kanbanId, joinKanbanRoom, leaveKanbanRoom]);

    // DnD sensors - disable keyboard sensor when editing
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        // Only enable keyboard sensor when not editing
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
            // Disable keyboard sensor when editing a column title
            options: {
                keyboardCodes: {
                    start: ["Space"],
                    cancel: ["Escape"],
                    end: ["Space"],
                },
            },
        })
    );

    // Group tasks by columnId and sort by order
    const tasksByColumn = useMemo(() => {
        const grouped: Record<string, Task[]> = {};

        // Initialize all columns with empty arrays
        columns.forEach((column) => {
            grouped[column.id] = [];
        });

        // Group tasks by their columnId
        tasks.forEach((task) => {
            const columnId = task.columnId as string;
            if (columnId && grouped[columnId]) {
                grouped[columnId].push(task);
            }
        });

        // Sort tasks by order property (if it exists) or by creation date
        Object.keys(grouped).forEach((columnId) => {
            grouped[columnId].sort((a, b) => {
                // If order property exists, use it
                if ("order" in a && "order" in b) {
                    return (a.order as number) - (b.order as number);
                }
                // Otherwise, sort by creation date (newest first)
                return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            });
        });

        return grouped;
    }, [tasks, columns]);

    // State for active column during drag
    const [activeColumn, setActiveColumn] = useState<string | null>(null);

    // Handlers
    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        const activeId = active.id as string;

        // Check if we're dragging a task
        const foundTask = tasks.find((task) => task.id === activeId);
        if (foundTask) {
            setActiveTask(foundTask);
            return;
        }

        // Check if we're dragging a column
        // const isColumn = TASK_STATUSES.some((status) => status.id === activeId);
        const isColumn = columns.some((status) => status.id === activeId);
        if (isColumn) {
            setActiveColumn(activeId);
        }
    };

    // Enhanced drag over handler for real-time sorting feedback
    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;

        // Skip if nothing is being dragged or if there's no target
        if (!active || !over) return;

        const activeId = active.id as string;
        const overId = over.id as string;

        // Skip if dragging over itself
        if (activeId === overId) return;

        // Only handle task sorting during dragOver
        const activeTask = tasks.find((task) => task.id === activeId);
        if (!activeTask) return; // Not dragging a task

        // Case 1: Dragging over another task
        const overTask = tasks.find((task) => task.id === overId);
        if (overTask) {
            // Only handle reordering within the same column
            if (activeTask.columnId !== overTask.columnId) return;

            // Get the column and tasks
            const columnId = activeTask.columnId as string;
            const tasksInColumn = tasksByColumn[columnId] || [];

            // Find the indices
            const activeIndex = tasksInColumn.findIndex((task) => task.id === activeId);
            const overIndex = tasksInColumn.findIndex((task) => task.id === overId);

            // Skip if indices are invalid or the same
            if (activeIndex < 0 || overIndex < 0 || activeIndex === overIndex) return;

            // Create a new array with the tasks reordered
            const reorderedTasks = arrayMove([...tasksInColumn], activeIndex, overIndex);

            // Update the order property for each task
            reorderedTasks.forEach((task, index) => {
                task.order = index;
            });

            // Update the tasks in the state
            setTasks((prev) => {
                // Create a new array with all tasks
                const newTasks = [...prev];

                // Replace the tasks in the column with the reordered tasks
                return newTasks.map((task) =>
                    task.columnId === columnId ? reorderedTasks.find((t) => t.id === task.id) || task : task
                );
            });
            return;
        }

        // Case 2: Dragging over a column
        const overColumn = columns.find((col) => col.id === overId);
        if (overColumn) {
            // Skip if it's the same column
            if (activeTask.columnId === overColumn.id) return;

            // Update the task's column in the state for immediate feedback
            setTasks((prev) =>
                prev.map((task) =>
                    task.id === activeTask.id
                        ? {
                            ...task,
                            columnId: overColumn.id,
                            status: overColumn.name.toLowerCase().replace(/\s+/g, "-") as
                                | "pending"
                                | "inProgress"
                                | "onHold"
                                | "completed"
                                | "cancelled",
                        }
                        : task
                )
            );
        }
    };

    // Scroll indicator functions - MUST be before any conditional returns
    const checkScrollability = useCallback(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const { scrollLeft, scrollWidth, clientWidth } = container;
        setCanScrollLeft(scrollLeft > 0);
        setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }, []);

    const handleScroll = useCallback(() => {
        checkScrollability();
    }, [checkScrollability]);

    const scrollToDirection = useCallback((direction: 'left' | 'right') => {
        const container = scrollContainerRef.current;
        if (!container) return;

        const scrollAmount = 320; // Column width + gap
        const targetScrollLeft = direction === 'left'
            ? container.scrollLeft - scrollAmount
            : container.scrollLeft + scrollAmount;

        container.scrollTo({
            left: targetScrollLeft,
            behavior: 'smooth'
        });
    }, []);

    // Set up optimistic updates for tasks - Always call this hook regardless of conditions
    const { addTaskOptimistic, updateTaskOptimistic, deleteTaskOptimistic } = useOptimisticKanbanUpdates(
        kanbanSocket,
        kanbanId,
        socketKanbanData,
        setSocketKanbanData
    );

    // set columns after fetch kanban
    useEffect(() => {
        if (kanban && !Array.isArray(kanban) && Array.isArray(kanban.columns)) {
            const mappedColumns = kanban.columns.map((column) => ({
                id: column._id,
                name: column.title,
            }));
            console.log("mappedColumns", mappedColumns);
            setColumns(mappedColumns);
        }
    }, [kanban]);

    // Check scrollability when columns change
    useEffect(() => {
        checkScrollability();

        // Show scroll hint initially if there are many columns
        // if (columns.length > 3) {
        //     setShowScrollHint(true);
        //     const timer = setTimeout(() => setShowScrollHint(false), 3000);
        //     return () => clearTimeout(timer);
        // }
    }, [columns, checkScrollability]);

    // Add scroll event listener
    useEffect(() => {
        const container = scrollContainerRef.current;
        if (!container) return;

        container.addEventListener('scroll', handleScroll);
        return () => container.removeEventListener('scroll', handleScroll);
    }, [handleScroll]);

    // Function to update a task's order within a column
    const updateTaskOrder = async (taskId: string, newOrder: number, srcCol: string, columnId: string) => {
        try {
            console.log({ columnId });
            handlers.updateTask(taskId, srcCol, {
                order: newOrder,
                kanbanColumn: columnId,
            });
        } catch (error) {
            console.error("Failed to update task order:", error);
        }
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (!over) {
            // Reset states
            setActiveTask(null);
            setActiveColumn(null);
            return;
        }
        const overId = over.id;
        console.log({ over });
        // Check if we're dragging a column over another column
        if (activeColumn) {
            // Find if the over element is a column or is inside a column
            const overColumn = columns.find((col) => col.id === overId)
                ? overId // Direct hit on a column
                : columns.find((col) => tasksByColumn[col.id]?.some((task: Task) => task.id === overId))?.id; // Hit on a task inside a column

            if (overColumn && activeColumn !== overColumn) {
                console.log(`Moving column ${activeColumn} to position of ${overColumn}`);
                const oldIndex = columns.findIndex((col) => col.id === activeColumn);
                const newIndex = columns.findIndex((col) => col.id === overColumn);

                const newOrderdColumns = arrayMove(columns, oldIndex, newIndex);

                setColumns(newOrderdColumns);
                console.log("Socket -> Update column order");
                try {
                    // Get the column's current title
                    const columnTitle = columns.find((col) => col.id === activeColumn)?.name || "Column";

                    // Find the new order index
                    const newOrderIndex = newOrderdColumns.findIndex((col) => col.id === activeColumn);

                    // Use socket handler to update column with order information
                    handlers.updateColumn(activeColumn, columnTitle, newOrderIndex);
                } catch (error) {
                    showErrorToast(error);
                }
            }
        }

        // If we're dragging a task
        if (activeTask) {
            console.log(`Drag ended for task ${activeTask.id}`);

            // Case 1: Task is dropped on a column (changing status)
            if (columns.some((col) => col.id === overId)) {
                // Direct column ID match - no need to convert from status
                const targetColumnId = overId as string;
                const targetColumn = columns.find((col) => col.id === targetColumnId);

                if (!targetColumn) {
                    console.error(`Could not find column with ID: ${targetColumnId}`);
                    return;
                }

                // Get status from column for task update
                const targetStatus = targetColumn.name.toLowerCase().replace(/\s+/g, "-") as
                    | "pending"
                    | "inProgress"
                    | "onHold"
                    | "completed"
                    | "cancelled";

                // Update local state first for immediate UI feedback
                setTasks((prev) =>
                    prev.map((task) =>
                        task.id === activeTask.id
                            ? {
                                ...task,
                                columnId: targetColumnId,
                                kanbanColumn: targetColumnId,
                                status: targetStatus,
                            }
                            : task
                    )
                );

                const sourceColumnId = activeTask.columnId as string;
                console.log("Socket -> Update task without order", targetColumnId);
                // Include the order in the update
                const tasksInColumn = tasksByColumn[targetColumnId] || [];
                const newPosition = tasksInColumn.length;

                handlers.updateTask(activeTask.id, sourceColumnId, {
                    kanbanColumn: targetColumnId,
                    order: newPosition,
                });
            }
            // Case 2: Task is dropped on another task or within a column (reordering)
            else {
                // First, check if it's dropped on another task
                const overTask = tasks.find((task) => task.id === overId);

                // Determine the target column ID directly (not status)
                let targetColumnId = null;

                // If dropped on a task, use that task's column
                if (overTask) {
                    targetColumnId = overTask.columnId as string;
                }
                // If dropped on a column, use that column's ID directly
                else {
                    const overColumn = columns.find((col) => col.id === overId);
                    if (overColumn) {
                        targetColumnId = overColumn.id;
                    }
                }

                // If we have a valid target column
                if (targetColumnId) {
                    // Get all tasks in the target column
                    const tasksInColumn = tasksByColumn[targetColumnId] || [];

                    // Get the target column name/status for task update
                    const targetColumn = columns.find((col) => col.id === targetColumnId);

                    if (!targetColumn) {
                        console.error(`Could not find column with id: ${targetColumnId}`);
                        return;
                    }

                    // If the task is moving to a new column
                    if (activeTask.columnId !== targetColumnId) {
                        // Get target position based on where it was dropped
                        let newPosition = 0;

                        // If dropped on another task, use its position
                        if (overTask) {
                            newPosition = tasksInColumn.findIndex((task) => task.id === overTask.id);
                        }
                        // If dropped directly on a column, add to the end
                        else {
                            newPosition = tasksInColumn.length;
                        }

                        // Update local state first for immediate UI feedback
                        setTasks((prev) =>
                            prev.map((task) =>
                                task.id === activeTask.id
                                    ? {
                                        ...task,
                                        columnId: targetColumnId,
                                        kanbanColumn: targetColumnId,
                                        order: newPosition,
                                        status: targetColumn.name.toLowerCase().replace(/\s+/g, "-") as
                                            | "pending"
                                            | "inProgress"
                                            | "onHold"
                                            | "completed"
                                            | "cancelled",
                                    }
                                    : task
                            )
                        );

                        const sourceColumnId = activeTask.columnId as string;

                        // Include the order position in the update
                        handlers.updateTask(activeTask.id, sourceColumnId, {
                            kanbanColumn: targetColumnId,
                            order: newPosition,
                        });
                    }
                    // If the task is being reordered within the same column
                    else {
                        // Find the indices
                        const oldIndex = tasksInColumn.findIndex((task) => task.id === activeTask.id);
                        let newIndex = 0;

                        // If dropped on another task, use its index
                        if (overTask) {
                            newIndex = tasksInColumn.findIndex((task) => task.id === overId);
                        }
                        // If dropped directly on a column, move to the end
                        else {
                            newIndex = tasksInColumn.length - 1;
                        }

                        // Always update the task, even if the indices are the same

                        // Update local state
                        const newTasks = [...tasks];

                        // Only reorder if indices are different
                        const reorderedTasks =
                            oldIndex !== newIndex ? arrayMove([...tasksInColumn], oldIndex, newIndex) : [...tasksInColumn];

                        // Update the order property for each task
                        reorderedTasks.forEach((task, index) => {
                            task.order = index;
                        });

                        // Replace the tasks in the original array
                        const updatedTasks = newTasks.map((task) =>
                            task.columnId === targetColumnId ? reorderedTasks.find((t) => t.id === task.id) || task : task
                        );

                        setTasks(updatedTasks);

                        // Update the active task's order
                        // This ensures the task:update event is always emitted
                        if (activeTask) {
                            const activeTaskIndex = reorderedTasks.findIndex((task) => task.id === activeTask.id);
                            if (activeTaskIndex >= 0) {
                                await updateTaskOrder(activeTask.id, activeTaskIndex, activeTask.kanbanColumn, targetColumnId);
                            }
                        }
                    }
                }
                // Removed the fallback case to prevent duplicate task:update events
                // The task will already be updated in one of the above cases
            }
        }

        // Reset states
        setActiveTask(null);
        setActiveColumn(null);
    };

    const handleTaskClick = (task: Task) => {
        console.log("Task clicked:", task.title);
        setSelectedTask(task);
        setIsPreviewModalOpen(true);
    };

    const handleEditFromPreview = () => {
        setIsPreviewModalOpen(false);
        onOpenEdit();
    };

    const handleClosePreview = () => {
        setIsPreviewModalOpen(false);
        setSelectedTask(null);
    };

    // Loading state
    if (socketLoading && !socketError) {
        return (
            <div className="flex items-center justify-center h-screen">
                <LoadingSpinner />
            </div>
        );
    }

    // Error state
    if (socketError) {
        return (
            <div className="flex flex-col items-center justify-center h-screen gap-4">
                <h2 className="text-xl font-semibold text-red-600">Error connecting to Kanban server: {socketError}</h2>
                <p className="text-gray-500">{connectionRetryCount > 0 ? `Retry attempts: ${connectionRetryCount}` : ""}</p>
                <Button onClick={() => window.location.reload()}>Retry</Button>
            </div>
        );
    }

    // Connection state
    if (!isConnected) {
        return (
            <div className="flex flex-col items-center justify-center h-screen gap-4">
                <div className="text-xl">Connecting to Kanban server...</div>
                <p className="text-gray-500">{connectionRetryCount > 0 ? `Retry attempts: ${connectionRetryCount}` : ""}</p>
                {connectionRetryCount > 3 && (
                    <div className="mt-4">
                        <p className="text-amber-600 mb-2">Having trouble connecting to the server. Falling back to local data.</p>
                        <Button
                            className="bg-amber-600 text-white"
                            onPress={() => {
                                // Use local data from REST API instead
                                if (kanban && !Array.isArray(kanban) && Array.isArray(kanban.columns)) {
                                    const mappedColumns = kanban.columns.map((column) => ({
                                        id: column._id,
                                        name: column.title,
                                    }));
                                    setColumns(mappedColumns);
                                    setSocketLoading(false);
                                }
                            }}>
                            Use Local Data
                        </Button>
                    </div>
                )}
            </div>
        );
    }


    // submit edit task form
    const handleSubmitForm = () => {
        if (activeTab === 'task') {
            taskFormRef.current?.submitForm();
        } else {
            followUpTaskRef.current?.submitForm();
        }
    };
    return (
        <div className="p-6 h-full bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            {/* Board Header */}
            <KanbanBoardHeader isConnected={isConnected} />

            {/* Kanban Board */}
            <div className="relative h-full">
                {/* Scroll Indicators */}
                {canScrollLeft && (
                    <div className="absolute left-0 top-0 bottom-0 z-10 flex items-center">
                        <button
                            onClick={() => scrollToDirection('left')}
                            className="ml-2 w-10 h-10 rounded-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-lg border border-gray-200/50 dark:border-gray-700/50 flex items-center justify-center hover:bg-white dark:hover:bg-gray-800 transition-all duration-200 hover:scale-110"
                            aria-label="Scroll left"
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
                                className="text-gray-600 dark:text-gray-300"
                            >
                                <polyline points="15 18 9 12 15 6"></polyline>
                            </svg>
                        </button>
                        {/* Left fade gradient */}
                        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-gray-50 dark:from-gray-900 to-transparent pointer-events-none"></div>
                    </div>
                )}

                {canScrollRight && (
                    <div className="absolute right-0 top-0 bottom-0 z-10 flex items-center">
                        {/* Right fade gradient */}
                        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-gray-50 dark:from-gray-900 to-transparent pointer-events-none"></div>
                        <button
                            onClick={() => scrollToDirection('right')}
                            className="mr-2 w-10 h-10 rounded-full bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm shadow-lg border border-gray-200/50 dark:border-gray-700/50 flex items-center justify-center hover:bg-white dark:hover:bg-gray-800 transition-all duration-200 hover:scale-110"
                            aria-label="Scroll right"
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
                                className="text-gray-600 dark:text-gray-300"
                            >
                                <polyline points="9 18 15 12 9 6"></polyline>
                            </svg>
                        </button>
                    </div>
                )}

                {/* Scroll Hint */}
                {showScrollHint && (
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-20 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg animate-pulse">
                        <div className="flex items-center gap-2 text-sm">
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
                            >
                                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path>
                            </svg>
                            Scroll horizontally to see more columns
                        </div>
                    </div>
                )}

                <div
                    ref={scrollContainerRef}
                    className="h-full overflow-x-auto pb-8 scrollbar-hide"
                    onScroll={handleScroll}
                >
                    <DndContext
                        sensors={sensors}
                        collisionDetection={(args) => {
                            // First, use the pointer within algorithm which is more accurate for this use case
                            const pointerCollisions = pointerWithin(args);
                            if (pointerCollisions.length > 0) {
                                return pointerCollisions;
                            }

                            // If no pointer collisions, fall back to rect intersection
                            const intersectionCollisions = rectIntersection(args);
                            if (intersectionCollisions.length > 0) {
                                return intersectionCollisions;
                            }

                            // Finally, use closest center as a last resort
                            return closestCenter(args);
                        }}
                        onDragStart={handleDragStart}
                        onDragOver={handleDragOver}
                        onDragEnd={handleDragEnd}
                        // Removed measuring configuration due to TypeScript errors
                        autoScroll={{
                            threshold: {
                                x: 0.1,
                                y: 0.2,
                            },
                            acceleration: 10,
                            interval: 5,
                        }}>
                        {/* Columns Container */}
                        <div className="flex gap-6 min-h-[70vh]">
                            <SortableContext items={columns.map((col) => col.id)} strategy={horizontalListSortingStrategy}>
                                {columns.map((column) => (
                                    <KanbanColumn
                                        key={column.id}
                                        kanbanId={!Array.isArray(kanban) && kanban ? kanban.id : ""}
                                        id={column.id}
                                        title={column.name}
                                        tasks={tasksByColumn[column.id] || []}
                                        isPending={column.isPending}
                                        onTaskClick={handleTaskClick}
                                        onUpdateColumn={(id, newTitle) => {
                                            // Prevent updating pending columns
                                            const col = columns.find((c) => c.id === id);
                                            if (col?.isPending) return;

                                            // Update column name in local state for immediate feedback
                                            setColumns((prevColumns) =>
                                                prevColumns.map((col) => (col.id === id ? { ...col, name: newTitle } : col))
                                            );

                                            // Use socket handler to update column
                                            handlers.updateColumn(id, newTitle);
                                        }}
                                        onDeleteColumn={(id) => {
                                            // Prevent deleting pending columns
                                            const col = columns.find((c) => c.id === id);
                                            if (col?.isPending) return;

                                            // Update local state for immediate feedback
                                            setColumns((prevColumns) => prevColumns.filter((col) => col.id !== id));

                                            // Use socket handler to delete column
                                            handlers.deleteColumn(id);
                                        }}
                                    />
                                ))}

                                {/* Add Column Component */}
                                <div
                                    className="w-[300px] min-w-[300px] flex-shrink-0 flex flex-col rounded-xl bg-gradient-to-br from-blue-50/80 to-indigo-50/80 dark:from-blue-900/10 dark:to-indigo-900/10 backdrop-blur-sm border border-blue-200/30 dark:border-blue-800/30 shadow-sm hover:shadow-md dark:shadow-blue-900/5 dark:hover:shadow-blue-800/10 transition-all duration-300 group overflow-hidden  cursor-pointer"
                                    onClick={() => {
                                        const newColumnTitle = "New Column";
                                        // Update local state for immediate feedback
                                        setColumns((prev) => [
                                            ...prev,
                                            {
                                                id: `temp-${Date.now()}`, // Temporary ID until server responds
                                                name: newColumnTitle,
                                                isPending: true, // Mark as pending until server responds
                                            },
                                        ]);
                                        // Use socket handler to add column
                                        console.log("Socket -> Add new column", newColumnTitle, columns.length);
                                        handlers.addColumn({ title: newColumnTitle, order: columns.length });
                                    }}>
                                    {/* Column Header - Matching the height of other column headers */}
                                    <div className="p-3 border-b border-blue-100/50 dark:border-blue-800/30 bg-white/50 dark:bg-gray-800/20 backdrop-blur-sm">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Add New Column</h3>
                                        </div>
                                    </div>

                                    {/* Column Body - Takes up the remaining height */}
                                    <div className="flex-1 flex items-center justify-center p-6 group-hover:bg-gradient-to-br group-hover:from-blue-100/30 group-hover:to-indigo-100/30 dark:group-hover:from-blue-900/20 dark:group-hover:to-indigo-900/20 transition-all duration-300">
                                        <div className="flex flex-col items-center gap-4 py-12">
                                            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700 flex items-center justify-center shadow-lg group-hover:shadow-blue-500/20 dark:group-hover:shadow-blue-700/30 group-hover:scale-110 transition-all duration-300 transform-gpu">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="28"
                                                    height="28"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2.5"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="text-white">
                                                    <line x1="12" y1="5" x2="12" y2="19"></line>
                                                    <line x1="5" y1="12" x2="19" y2="12"></line>
                                                </svg>
                                            </div>
                                            <span className="text-base font-medium text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">
                                                Add Column
                                            </span>
                                            <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-[200px]">
                                                Create a new column to organize your tasks
                                            </p>
                                        </div>
                                    </div>

                                    {/* Decorative Element */}
                                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-indigo-500/5 dark:from-blue-400/5 dark:to-indigo-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                                </div>
                            </SortableContext>
                        </div>

                        {/* Drag Overlay - Enhanced for smoother dragging experience */}
                        <DragOverlay
                            modifiers={[restrictToWindowEdges]}
                            dropAnimation={{
                                duration: 400,
                                easing: "cubic-bezier(0.18, 0.67, 0.6, 1.22)",
                            }}
                            zIndex={1000}>
                            {activeTask ? (
                                <div className="w-[300px]">
                                    <KanbanTask task={activeTask} isDragOverlay={true} />
                                </div>
                            ) : activeColumn ? (
                                <div className="w-[300px] opacity-95 scale-105 shadow-2xl rounded-xl overflow-hidden border-2 border-blue-300 dark:border-blue-500/50">
                                    <KanbanColumn
                                        kanbanId={!Array.isArray(kanban) && kanban ? kanban.id : ""}
                                        id={activeColumn}
                                        title={columns.find((col) => col.id === activeColumn)?.name || ""}
                                        tasks={tasksByColumn[activeColumn] || []}
                                        onTaskClick={handleTaskClick}
                                    />
                                </div>
                            ) : null}
                        </DragOverlay>
                    </DndContext>
                </div>

                {/* Task Preview Modal */}
                {selectedTask && (
                    <TaskPreviewModal
                        task={selectedTask}
                        isOpen={isPreviewModalOpen}
                        onClose={handleClosePreview}
                        onEdit={handleEditFromPreview}
                    />
                )}

                {/* Task Detail Modal */}
                <AnimatePresence>
                    {isEditModalOpen && selectedTask && (
                        <AddModal
                            isOpen={isEditModalOpen}
                            onClose={onCloseEditModal}
                            onSave={handleSubmitForm}
                            title={`Edit Task`}
                            size="lg"
                            isLoading={isEditPending}
                            cancelButtonText="Cancel"
                            hideFooter={activeTab === "followup"}
                        >
                            {/* EditTaskTabs component */}
                            <EditTaskTabs
                                tabs={tabItems}
                                activeTab={activeTab}
                                onTabChange={(tabId) => setActiveTab(tabId as 'task' | 'followup')}
                            />

                            {/* EditTaskTabContent components */}
                            <EditTaskTabContent activeTab={activeTab} tabId="task">
                                <EditTask
                                    ref={taskFormRef}
                                    jobID={type === "job" ? owner ?? undefined : undefined}
                                    projectID={type === "project" ? owner ?? undefined : undefined}
                                    task={selectedTask}
                                    onClose={onCloseEditModal}
                                    onPendingChange={setIsEditPending}
                                />
                            </EditTaskTabContent>

                            <EditTaskTabContent activeTab={activeTab} tabId="followup">
                                <FollowUpTask
                                    ref={followUpTaskRef}
                                    taskId={selectedTask._id}
                                    notes={selectedTask.notes}
                                />
                            </EditTaskTabContent>
                        </AddModal>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default KanbanBoard;
