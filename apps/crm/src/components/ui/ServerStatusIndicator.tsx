import React, { useState, useEffect } from "react";
import { WifiOff, RefreshCw } from "lucide-react";
import { useServerStatusContext } from "@/contexts/ServerStatusContext";

/**
 * Component that displays a banner when the server is unavailable
 * Uses the ServerStatusContext to monitor server availability
 */
export default function ServerStatusIndicator() {
  const { isAvailable, checkStatus } = useServerStatusContext();
  const [isVisible, setIsVisible] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  // Update visibility when server availability changes
  useEffect(() => {
    if (!isAvailable) {
      setIsVisible(true);
    } else {
      // Keep the indicator visible for a short time after reconnecting
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [isAvailable]);

  // Manual retry handler
  const handleRetry = async () => {
    setIsChecking(true);
    await checkStatus();
    setIsChecking(false);
  };

  // Don't render anything if we're not showing the indicator
  if (!isVisible && isAvailable) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-md w-full bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg shadow-lg overflow-hidden">
      <div className="p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0">
            {isChecking ? (
              <RefreshCw className="h-5 w-5 text-amber-500 animate-spin" />
            ) : (
              <WifiOff className="h-5 w-5 text-red-500" />
            )}
          </div>
          <div className="ml-3 w-0 flex-1 pt-0.5">
            <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
              {isChecking ? "Checking server connection..." : "Server connection lost"}
            </h3>
            <p className="mt-1 text-sm text-red-700 dark:text-red-300">
              {isChecking
                ? "Attempting to reconnect to the server..."
                : "We're having trouble connecting to the server. Your changes may not be saved."}
            </p>
            <div className="mt-3 flex space-x-2">
              <button
                onClick={handleRetry}
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                disabled={isChecking}>
                {isChecking ? (
                  <>
                    <RefreshCw className="animate-spin -ml-0.5 mr-2 h-4 w-4" />
                    Reconnecting...
                  </>
                ) : (
                  <>
                    <RefreshCw className="-ml-0.5 mr-2 h-4 w-4" />
                    Try Again
                  </>
                )}
              </button>
              <button
                onClick={() => setIsVisible(false)}
                className="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-xs font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                Dismiss
              </button>
            </div>
          </div>
        </div>
      </div>
      {isChecking && (
        <div className="bg-amber-500 h-1">
          <div className="bg-amber-600 h-1 animate-pulse" style={{ width: "60%" }}></div>
        </div>
      )}
    </div>
  );
}
