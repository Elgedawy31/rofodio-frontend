import { useNavigate } from "react-router-dom";
import { WifiOff, RefreshCw, Home } from "lucide-react";
import { useServerStatusContext } from "@/contexts/ServerStatusContext";

export default function ServerUnavailablePage() {
  const navigate = useNavigate();
  const { checkStatus, resetStatus } = useServerStatusContext();

  // Handle retry attempt
  const handleRetry = async () => {
    // Reset status and check status
    await checkStatus();
    // Navigate back to the previous page or home
    navigate(-1);
  };

  // Handle going home
  const handleGoHome = async () => {
    // Reset status
    resetStatus();
    // Navigate to home
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-xl shadow-xl overflow-hidden">
        <div className="p-8">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center justify-center animate-ping opacity-30">
                <WifiOff className="h-16 w-16 text-red-500" />
              </div>
              <WifiOff className="h-16 w-16 text-red-500 relative" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-2">Server Unavailable</h1>

          <p className="text-center text-gray-600 dark:text-gray-300 mb-6">
            We're having trouble connecting to our servers. This could be due to maintenance, high traffic, or network
            issues.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleRetry}
              className="flex-1 flex items-center justify-center px-4 py-3 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </button>

            <button
              onClick={handleGoHome}
              className="flex-1 flex items-center justify-center px-4 py-3 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
              <Home className="h-4 w-4 mr-2" />
              Go Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
