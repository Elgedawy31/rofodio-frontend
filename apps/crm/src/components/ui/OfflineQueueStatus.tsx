import React, { useState, useEffect } from "react";
import { Database, Trash2, AlertCircle } from "lucide-react";
import { getQueue, clearQueue } from "@/utils/offlineQueue";
import { useServerStatusContext } from "@/contexts/ServerStatusContext";

/**
 * Component that displays the status of the offline request queue
 * and allows users to manage queued requests
 */
export default function OfflineQueueStatus() {
  const [queueCount, setQueueCount] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  // @ts-expect-error maxRetryAttemptsReached is not a valid property
  const { status: serverStatus, maxRetryAttemptsReached } = useServerStatusContext();

  // Update queue count periodically
  useEffect(() => {
    const updateQueueCount = () => {
      const queue = getQueue();
      setQueueCount(queue.length);
    };

    // Initial update
    updateQueueCount();

    // Set up interval to check queue
    const intervalId = setInterval(updateQueueCount, 5000);

    return () => clearInterval(intervalId);
  }, []);

  // Don't show anything if queue is empty or if max retry attempts reached
  // (in which case we'll show the ServerUnavailablePage instead)
  if (queueCount === 0 || maxRetryAttemptsReached) return null;

  // Handle clearing the queue
  const handleClearQueue = () => {
    if (window.confirm("Are you sure you want to clear all pending requests? This data will be lost.")) {
      clearQueue();
      setQueueCount(0);
      setIsExpanded(false);
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 max-w-md bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg shadow-lg overflow-hidden">
      <div className="p-3 cursor-pointer flex items-center justify-between" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-center">
          <Database className="h-5 w-5 text-amber-500 mr-2" />
          <span className="text-sm font-medium text-amber-800 dark:text-amber-200">
            {queueCount} {queueCount === 1 ? "request" : "requests"} pending
          </span>
        </div>
        <div className="flex items-center">
          {serverStatus === "unavailable" && <AlertCircle className="h-4 w-4 text-red-500 mr-2" />}
          <button
            className="ml-2 p-1 rounded-full hover:bg-amber-100 dark:hover:bg-amber-800/50"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}>
            <svg
              className={`h-4 w-4 text-amber-500 transform transition-transform ${isExpanded ? "rotate-180" : ""}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 pt-1">
          <p className="text-sm text-amber-700 dark:text-amber-300 mb-3">
            {serverStatus === "unavailable"
              ? "You're currently offline. These requests will be sent when you reconnect."
              : "These requests are waiting to be processed. They will be sent automatically."}
          </p>

          <div className="flex space-x-2">
            <button
              onClick={handleClearQueue}
              className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500">
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              Clear Queue
            </button>

            <button
              onClick={() => setIsExpanded(false)}
              className="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-xs font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
