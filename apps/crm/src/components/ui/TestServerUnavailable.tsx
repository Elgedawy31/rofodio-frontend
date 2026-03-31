import React from "react";
import { AlertTriangle } from "lucide-react";
import { useServerStatusContext } from "@/contexts/ServerStatusContext";

/**
 * A component that provides a button to test the server unavailability functionality
 * This is for development/testing purposes only
 */
export default function TestServerUnavailable() {
  // @ts-expect-error handleServerError is not a valid property of useServerStatusContext
  const { handleServerError } = useServerStatusContext();

  // Handle simulating server unavailability
  const handleSimulateUnavailable = () => {
    // Call handleServerError to simulate server unavailability
    handleServerError();
  };

  return (
    <div className="fixed top-4 right-4 z-50">
      <button
        onClick={handleSimulateUnavailable}
        className="flex items-center px-3 py-2 bg-yellow-100 border border-yellow-300 rounded-md text-yellow-800 text-sm hover:bg-yellow-200 transition-colors"
        title="This will simulate server unavailability for testing purposes">
        <AlertTriangle className="h-4 w-4 mr-2" />
        Test Server Unavailable
      </button>
    </div>
  );
}
