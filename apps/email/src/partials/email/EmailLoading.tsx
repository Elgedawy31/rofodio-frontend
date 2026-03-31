import React from "react";
import { Loader2 } from "lucide-react";

const Loading: React.FC =()=> {
  return (
    <div className="flex items-center rounded-3xl mx-1 justify-center min-h-[80vh] dark:bg-gray-700 bg-gray-300">
      <div className="relative">
        {/* Main pulse effect */}
        <div className="absolute -inset-2">
          <div className="w-24 h-24 rounded-full bg-blue-500 opacity-20 animate-ping" />
        </div>

        {/* Spinning loader */}
        <div className="relative">
          <Loader2 className="w-24 h-24 text-blue-500 animate-spin" />
        </div>

        {/* Loading text */}
        <div className="mt-8 text-center">
          <p className="text-gray-800 dark:text-gray-200 font-semibold">
            Loading
          </p>
          <div className="flex justify-center gap-1 mt-2">
            <div
              className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
              style={{ animationDelay: "0ms" }}
            />
            <div
              className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
              style={{ animationDelay: "150ms" }}
            />
            <div
              className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
              style={{ animationDelay: "300ms" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Loading;
