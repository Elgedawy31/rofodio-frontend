import React, { useEffect, useState } from 'react';
import { useKanbanSocket } from '../../lib/sockets/kanban-socket.context';
import { useKanbanHandlers, useOptimisticKanbanUpdates } from '../../lib/sockets/use-kanban-handlers';
import { KanbanType, TaskType } from '../../lib/sockets/kanban-socket.context';

interface KanbanSocketExampleProps {
  kanbanId: string;
}

const KanbanSocketExample: React.FC<KanbanSocketExampleProps> = ({ kanbanId }) => {
  // State
  const [kanban, setKanban] = useState<KanbanType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Get the socket from context
  const { kanbanSocket, joinKanbanRoom, leaveKanbanRoom, isConnected } = useKanbanSocket();

  // Set up event handlers
  const handlers = useKanbanHandlers(kanbanSocket, kanbanId, {
    onKanbanInit: (data) => {
      console.log('Kanban initialized:', data);
      setKanban(data);
      setLoading(false);
    },
    onKanbanUpdate: (data) => {
      console.log('Kanban updated:', data);
      setKanban(data);
    },
    onError: (errorMsg) => {
      console.error('Kanban error:', errorMsg);
      setError(errorMsg);
      setLoading(false);
    }
  });

  // Set up optimistic updates
  const {
    addTaskOptimistic,
    updateTaskOptimistic,
    deleteTaskOptimistic
  } = useOptimisticKanbanUpdates(
    kanbanSocket,
    kanbanId,
    kanban,
    setKanban
  );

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

  // Example handlers for UI interactions
  const handleAddColumn = () => {
    const columnTitle = prompt('Enter column title:');
    if (columnTitle) {
      handlers.addColumn({ title: columnTitle });
    }
  };

  const handleUpdateColumn = (columnId: string) => {
    const column = kanban?.columns.find(col => col._id === columnId);
    if (column) {
      const newTitle = prompt('Enter new column title:', column.title);
      if (newTitle && newTitle !== column.title) {
        handlers.updateColumn(columnId, newTitle);
      }
    }
  };

  const handleDeleteColumn = (columnId: string) => {
    if (confirm('Are you sure you want to delete this column?')) {
      handlers.deleteColumn(columnId);
    }
  };

  const handleAddTask = (columnId: string) => {
    const taskTitle = prompt('Enter task title:');
    if (taskTitle) {
      addTaskOptimistic({
        title: taskTitle,
        columnId,
        description: '',
      });
    }
  };

  const handleUpdateTask = (taskId: string) => {
    let taskToUpdate: TaskType | undefined;
    let columnId: string | undefined;

    // Find the task
    for (const column of kanban?.columns || []) {
      const task = column.tasks.find(t => t._id === taskId);
      if (task) {
        taskToUpdate = task;
        columnId = column._id;
        break;
      }
    }

    if (taskToUpdate && columnId) {
      const newTitle = prompt('Enter new task title:', taskToUpdate.title);
      if (newTitle && newTitle !== taskToUpdate.title) {
        updateTaskOptimistic(taskId, { title: newTitle });
      }
    }
  };

  const handleMoveTask = (taskId: string) => {
    let taskToMove: TaskType | undefined;

    // Find the task
    for (const column of kanban?.columns || []) {
      const task = column.tasks.find(t => t._id === taskId);
      if (task) {
        taskToMove = task;
        break;
      }
    }

    if (taskToMove && kanban) {
      // Create a list of column options
      const columnOptions = kanban.columns
        .filter(col => col._id !== taskToMove?.columnId)
        .map(col => ({ id: col._id, name: col.title }));

      // Show a simple dropdown (in a real app, you'd use a proper UI component)
      const targetColumnId = prompt(
        `Select a column to move the task to:\n${columnOptions.map((col, i) => `${i + 1}. ${col.name}`).join('\n')}`,
        '1'
      );

      if (targetColumnId && !isNaN(Number(targetColumnId))) {
        const index = Number(targetColumnId) - 1;
        if (index >= 0 && index < columnOptions.length) {
          updateTaskOptimistic(taskId, { columnId: columnOptions[index].id });
        }
      }
    }
  };

  const handleDeleteTask = (taskId: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTaskOptimistic(taskId);
    }
  };

  // Loading state
  if (loading) {
    return <div>Loading Kanban board...</div>;
  }

  // Error state
  if (error) {
    return <div>Error: {error}</div>;
  }

  // Connection state
  if (!isConnected) {
    return <div>Connecting to Kanban server...</div>;
  }

  // No data state
  if (!kanban) {
    return <div>No Kanban board found.</div>;
  }

  return (
    <div className="kanban-board">
      <div className="kanban-header">
        <h1>{kanban.name || 'Kanban Board'}</h1>
        <button onClick={handleAddColumn}>Add Column</button>
      </div>

      <div className="kanban-columns">
        {kanban.columns.map(column => (
          <div key={column._id} className="kanban-column">
            <div className="column-header">
              <h2>{column.title}</h2>
              <div className="column-actions">
                <button onClick={() => handleUpdateColumn(column._id)}>Edit</button>
                <button onClick={() => handleDeleteColumn(column._id)}>Delete</button>
                <button onClick={() => handleAddTask(column._id)}>Add Task</button>
              </div>
            </div>

            <div className="column-tasks">
              {column.tasks.map(task => (
                <div key={task._id} className="task-card">
                  <h3>{task.title}</h3>
                  {task.description && <p>{task.description}</p>}
                  <div className="task-actions">
                    <button onClick={() => handleUpdateTask(task._id)}>Edit</button>
                    <button onClick={() => handleMoveTask(task._id)}>Move</button>
                    <button onClick={() => handleDeleteTask(task._id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KanbanSocketExample;