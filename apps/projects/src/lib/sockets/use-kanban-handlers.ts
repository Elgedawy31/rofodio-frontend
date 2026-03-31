import { useEffect, useCallback } from "react";
import type { Socket } from "socket.io-client";
import { KanbanType, TaskType, ColumnType } from "./kanban-socket.context";

/**
 * Event handler types for Kanban socket events
 */
export type KanbanEventHandlers = {
  onKanbanInit?: (kanban: KanbanType) => void;
  onKanbanUpdate?: (kanban: KanbanType) => void;
  onTaskUpdate?: (task: TaskType) => void;
  onColumnUpdate?: (column: ColumnType) => void;
  onError?: (error: string) => void;
};

/**
 * Hook to handle Kanban socket events
 * @param socket The socket instance
 * @param kanbanId The ID of the Kanban board
 * @param handlers Event handlers
 */
export const useKanbanHandlers = (
  socket: Socket | null,
  kanbanId: string,
  handlers: KanbanEventHandlers
) => {
  // Memoize the error handler to prevent unnecessary re-renders
  const handleError = useCallback(
    (error: string) => {
      console.error("Kanban socket error:", error);
      handlers.onError?.(error);
    },
    [handlers]
  );

  useEffect(() => {
    if (!socket || !kanbanId) return;

    // Handler for initial Kanban data
    const handleKanbanInit = (kanban: KanbanType) => {
      console.log("Received kanban:init event", kanban._id);
      if (kanban._id === kanbanId) {
        handlers.onKanbanInit?.(kanban);
      }
    };

    // Handler for Kanban updates
    const handleKanbanUpdate = (kanban: KanbanType) => {
      console.log("Received kanban:update event", kanban._id);
      if (kanban._id === kanbanId) {
        console.log("Updating Kanban data with new data:", kanban);
        handlers.onKanbanUpdate?.(kanban);
      }
    };

    // Set up event listeners
    socket.on("kanban:init", handleKanbanInit);
    socket.on("kanban:update", handleKanbanUpdate);
    socket.on("error", handleError);

    // Clean up event listeners on unmount or when dependencies change
    return () => {
      socket.off("kanban:init", handleKanbanInit);
      socket.off("kanban:update", handleKanbanUpdate);
      socket.off("error", handleError);
    };
  }, [socket, kanbanId, handlers, handleError]);

  // Return methods to emit events to the server
  return {
    // Column operations
    addColumn: useCallback(
      (column: Partial<ColumnType>) => {
        if (socket && kanbanId) {
          // Format the column data to match what the backend expects
          // Using 1-based ordering as required by the backend
          const formattedColumn = {
            title: column.title || "New Column",
            order: typeof column.order === "number" ? column.order + 1 : 1, // Ensure minimum value is 1
          };
          socket.emit("column:add", { kanbanId, column: formattedColumn });
        }
      },
      [socket, kanbanId]
    ),

    updateColumn: useCallback(
      (columnId: string, title: string, order?: number) => {
        if (socket && kanbanId) {
          // Check if order is a number (including 0) rather than just truthy
          // This ensures that order 0 (first position) is properly converted to 1 (1-based indexing)
          socket.emit("column:update", {
            kanbanId,
            column: {
              columnId,
              title,
              order: typeof order === "number" ? order + 1 : undefined,
            },
          });
        }
      },
      [socket, kanbanId]
    ),

    deleteColumn: useCallback(
      (columnId: string) => {
        if (socket && kanbanId) {
          socket.emit("column:delete", { kanbanId, columnId });
        }
      },
      [socket, kanbanId]
    ),

    // Task operations
    addTask: useCallback(
      (task: Partial<TaskType>) => {
        if (socket && kanbanId) {
          socket.emit("task:add", {
            kanbanId,
            task: {
              title: task.title || "New Task",
              description: task.description || "",
              columnId: task.columnId,
              order: typeof task.order === "number" ? task.order + 1 : 1, // Using 1-based ordering as required by the backend
            },
          });
        }
      },
      [socket, kanbanId]
    ),

    updateTask: useCallback(
      (taskId: string, srcCol: string, updates: Partial<TaskType>) => {
        if (socket && kanbanId) {
          // Adjust order to 1-based if it exists
          const adjustedUpdates = { ...updates };
          if (typeof adjustedUpdates.order === "number") {
            adjustedUpdates.order = adjustedUpdates.order + 1;
          }
          socket.emit("task:update", {
            kanbanId,
            taskId,
            srcColumn: srcCol,
            updates: adjustedUpdates,
          });
        }
      },
      [socket, kanbanId]
    ),

    deleteTask: useCallback(
      (taskId: string) => {
        if (socket && kanbanId) {
          socket.emit("task:delete", { kanbanId, taskId });
        }
      },
      [socket, kanbanId]
    ),
  };
};

/**
 * Hook to use optimistic updates with Kanban operations
 * @param socket The socket instance
 * @param kanbanId The ID of the Kanban board
 * @param currentKanban The current Kanban data
 * @param setKanban Function to update the Kanban data
 */
export const useOptimisticKanbanUpdates = (
  socket: Socket | null,
  kanbanId: string,
  currentKanban: KanbanType | null,
  setKanban: (kanban: KanbanType) => void
) => {
  // Add a task with optimistic update
  const addTaskOptimistic = useCallback(
    async (task: Partial<TaskType> & { columnId: string }) => {
      if (!socket || !kanbanId || !currentKanban) return;

      // Generate a temporary ID
      const tempId = `temp-${Date.now()}`;

      // Create the task with the temporary ID
      const newTask: TaskType = {
        _id: tempId,
        title: task.title || "New Task",
        description: task.description || "",
        ...task,
      };

      // Update the UI optimistically
      const updatedKanban = {
        ...currentKanban,
        columns: currentKanban.columns.map((col) =>
          col._id === task.columnId
            ? { ...col, tasks: [...col.tasks, newTask] }
            : col
        ),
      };

      setKanban(updatedKanban);

      try {
        // Emit the event to the server
        socket.emit("task:add", {
          kanbanId,
          task: {
            title: newTask.title,
            description: newTask.description,
            order: typeof task.order === "number" ? task.order + 1 : 1, // Using 1-based ordering
            // Spread the rest of the task properties, but exclude those we've already set
            ...Object.entries(task)
              .filter(
                ([key]) => !["title", "description", "order"].includes(key)
              )
              .reduce((obj, [key, value]) => ({ ...obj, [key]: value }), {}),
          },
        });
      } catch (error) {
        console.error("Failed to add task:", error);

        // Rollback on error
        setKanban(currentKanban);
      }
    },
    [socket, kanbanId, currentKanban, setKanban]
  );

  // Update a task with optimistic update
  const updateTaskOptimistic = useCallback(
    async (taskId: string, updates: Partial<TaskType>) => {
      if (!socket || !kanbanId || !currentKanban) return;

      // Find the task and its column
      let taskColumn: ColumnType | undefined;
      let taskToUpdate: TaskType | undefined;

      for (const column of currentKanban.columns) {
        const task = column.tasks.find((t) => t._id === taskId);
        if (task) {
          taskColumn = column;
          taskToUpdate = task;
          break;
        }
      }

      if (!taskColumn || !taskToUpdate) return;

      // If we're changing the column, handle it differently
      if (updates.columnId && updates.columnId !== taskToUpdate.columnId) {
        const targetColumn = currentKanban.columns.find(
          (col) => col._id === updates.columnId
        );
        if (!targetColumn) return;

        // Create updated Kanban with task moved to new column
        const updatedKanban = {
          ...currentKanban,
          columns: currentKanban.columns.map((col) => {
            if (col._id === taskColumn?._id) {
              // Remove from original column
              return {
                ...col,
                tasks: col.tasks.filter((t) => t._id !== taskId),
              };
            } else if (col._id === updates.columnId) {
              // Add to target column
              return {
                ...col,
                tasks: [
                  ...col.tasks,
                  { ...taskToUpdate, ...updates, columnId: updates.columnId },
                ],
              };
            }
            return col;
          }),
        };

        setKanban(updatedKanban);
      } else {
        // Update the task in place
        const updatedKanban = {
          ...currentKanban,
          columns: currentKanban.columns.map((col) => {
            if (col._id === taskColumn?._id) {
              return {
                ...col,
                tasks: col.tasks.map((t) =>
                  t._id === taskId ? { ...t, ...updates } : t
                ),
              };
            }
            return col;
          }),
        };

        setKanban(updatedKanban);
      }

      try {
        // Emit the event to the server
        socket.emit("task:update", {
          kanbanId,
          taskId,
          updates,
        });
      } catch (error) {
        console.error("Failed to update task:", error);

        // Rollback on error
        setKanban(currentKanban);
      }
    },
    [socket, kanbanId, currentKanban, setKanban]
  );

  // Delete a task with optimistic update
  const deleteTaskOptimistic = useCallback(
    async (taskId: string) => {
      if (!socket || !kanbanId || !currentKanban) return;

      // Update the UI optimistically
      const updatedKanban = {
        ...currentKanban,
        columns: currentKanban.columns.map((col) => ({
          ...col,
          tasks: col.tasks.filter((t) => t._id !== taskId),
        })),
      };

      setKanban(updatedKanban);

      try {
        // Emit the event to the server
        socket.emit("task:delete", {
          kanbanId,
          taskId,
        });
      } catch (error) {
        console.error("Failed to delete task:", error);

        // Rollback on error
        setKanban(currentKanban);
      }
    },
    [socket, kanbanId, currentKanban, setKanban]
  );

  return {
    addTaskOptimistic,
    updateTaskOptimistic,
    deleteTaskOptimistic,
  };
};
