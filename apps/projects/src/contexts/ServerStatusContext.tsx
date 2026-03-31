import React, { createContext, useContext, ReactNode } from "react";

// Define the context type
interface ServerStatusContextType {
  isAvailable: boolean;
  checkStatus: () => Promise<boolean>;
  resetStatus: () => void;
}

// Create the context with a default value
const ServerStatusContext = createContext<ServerStatusContextType | undefined>(undefined);

interface ServerStatusProviderProps {
  children: ReactNode;
}

/**
 * Provider component that makes server status available to all child components
 */
export function ServerStatusProvider({ children }: ServerStatusProviderProps) {
  const [isAvailable, setIsAvailable] = React.useState(true);

  // Function to check server status (only used when manually retrying)
  const checkStatus = React.useCallback(async () => {
    setIsAvailable(true);
    return true;
  }, []);

  // Function to reset status
  const resetStatus = React.useCallback(() => {
    setIsAvailable(true);
  }, []);

  const value = {
    isAvailable,
    checkStatus,
    resetStatus,
  };

  return <ServerStatusContext.Provider value={value}>{children}</ServerStatusContext.Provider>;
}

/**
 * Hook to use the server status context
 */
export function useServerStatusContext() {
  const context = useContext(ServerStatusContext);

  if (context === undefined) {
    throw new Error("useServerStatusContext must be used within a ServerStatusProvider");
  }

  return context;
}
