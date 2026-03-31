import React, { createContext, useContext, useEffect, useRef, useCallback } from 'react';
import { socketClient } from './socket-client';
import type { Socket } from 'socket.io-client';
import { TaskNote } from '@/types/task.type';

// Types for Kanban data
export interface TaskType {
  _id: string;
  title: string;
  description?: string;
  status?: string;
  columnId?: string;
  order?: number;
  dueDate?: Date;
  assignedTo?: string;
  notes?: TaskNote[];
  [key: string]: any;
}

export interface ColumnType {
  _id: string;
  title: string;
  tasks: TaskType[];
  order?: number;
}

export interface KanbanType {
  _id: string;
  name: string;
  columns: ColumnType[];
}

// Context type definition
type KanbanSocketContextType = {
  kanbanSocket: Socket | null;
  joinKanbanRoom: (kanbanId: string) => void;
  leaveKanbanRoom: (kanbanId: string) => void;
  isConnected: boolean;
};

// Create context with default values
const KanbanSocketContext = createContext<KanbanSocketContextType>({
  kanbanSocket: null,
  joinKanbanRoom: () => { },
  leaveKanbanRoom: () => { },
  isConnected: false,
});

interface KanbanSocketProviderProps {
  children: React.ReactNode;
  token?: string;
}
import { parseCookies } from 'nookies'

/**
 * Provider component for Kanban socket functionality
 */
export const KanbanSocketProvider: React.FC<KanbanSocketProviderProps> = ({
  children,

}) => {
  const token = parseCookies().token || '';
  const kanbanSocketRef = useRef<Socket | null>(null);
  const roomsRef = useRef<Set<string>>(new Set());
  const [isConnected, setIsConnected] = React.useState(false);

  useEffect(() => {
    const initializeSocket = () => {
      // Get the kanban namespace socket
      kanbanSocketRef.current = socketClient.getNamespace('/kanban', token);
      socketClient.initialize(token);

      const handleConnect = () => {

        console.log('Connected to Kanban namespace');
        setIsConnected(true);

        // Rejoin rooms on reconnect
        roomsRef.current.forEach(room => {
          console.log(`Rejoining room ${room} after reconnect`);
          kanbanSocketRef.current?.emit('kanban:connect', { kanbanId: room });
        });
      };

      const handleDisconnect = () => {
        console.log('Disconnected from Kanban namespace');
        setIsConnected(false);
      };

      const handleError = (error: any) => {
        console.error('Kanban socket error:', error);
        setIsConnected(false);

        // Attempt to reconnect after a delay if there's an error
        setTimeout(() => {
          if (kanbanSocketRef.current) {
            console.log('Attempting to reconnect to Kanban socket...');
            kanbanSocketRef.current.connect();
          }
        }, 5000); // Try to reconnect after 5 seconds
      };

      // Set up event listeners
      kanbanSocketRef.current.on('connect', handleConnect);
      kanbanSocketRef.current.on('disconnect', handleDisconnect);
      kanbanSocketRef.current.on('error', handleError);

      // Connect to the socket
      kanbanSocketRef.current.connect();

      return () => {
        // Clean up event listeners
        if (kanbanSocketRef.current) {
          kanbanSocketRef.current.off('connect', handleConnect);
          kanbanSocketRef.current.off('disconnect', handleDisconnect);
          kanbanSocketRef.current.off('error', handleError);
          kanbanSocketRef.current.disconnect();
        }
        roomsRef.current.clear();
        setIsConnected(false);
      };
    };

    // Only initialize if we have a token (or if token is not required)
    initializeSocket();

    // Clean up on unmount
    return () => {
      if (kanbanSocketRef.current) {
        kanbanSocketRef.current.disconnect();
      }
    };
  }, [token]);

  /**
   * Join a Kanban board room
   */
  const joinKanbanRoom = useCallback((kanbanId: string) => {
    if (kanbanSocketRef.current && !roomsRef.current.has(kanbanId)) {
      console.log(`Joining Kanban room: ${kanbanId}`);
      kanbanSocketRef.current.emit('kanban:connect', { kanbanId });
      roomsRef.current.add(kanbanId);
    }
  }, []);

  /**
   * Leave a Kanban board room
   */
  const leaveKanbanRoom = useCallback((kanbanId: string) => {
    if (kanbanSocketRef.current && roomsRef.current.has(kanbanId)) {
      console.log(`Leaving Kanban room: ${kanbanId}`);
      kanbanSocketRef.current.emit('kanban:leave', kanbanId);
      roomsRef.current.delete(kanbanId);
    }
  }, []);

  return (
    <KanbanSocketContext.Provider
      value={{
        kanbanSocket: kanbanSocketRef.current,
        joinKanbanRoom,
        leaveKanbanRoom,
        isConnected,
      }}
    >
      {children}
    </KanbanSocketContext.Provider>
  );
};

/**
 * Hook to use the Kanban socket context
 * 
 * Note: This is defined as a named function declaration instead of a const arrow function
 * to ensure compatibility with Vite's Fast Refresh
 */
export function useKanbanSocket() {
  const context = useContext(KanbanSocketContext);
  if (!context) {
    throw new Error('useKanbanSocket must be used within a KanbanSocketProvider');
  }
  return context;
}