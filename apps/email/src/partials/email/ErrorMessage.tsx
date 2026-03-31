import React from "react";
import { AlertTriangle } from "lucide-react";
type ErrorMessageProps = {
  message: string;
};
const ErrorMessage = ({ message }: ErrorMessageProps) => {
  return (
    <div className="flex flex-col items-center justify-center h-[80vh] space-y-6 animate-fadeIn">
      <div className="w-32 h-32 bg-red-100 rounded-full flex items-center justify-center animate-bounce">
        <AlertTriangle className="w-16 h-16 text-red-500" />
      </div>
      <div className="text-center space-y-3">
        <h3 className="text-2xl font-semibold text-red-600">
          Oops! Something went wrong
        </h3>
        <p className="text-red-500 text-lg max-w-md">{message}</p>
      </div>
      <div className="text-sm text-placeholderText">
        Please try again later or contact support if the issue persists
      </div>
    </div>
  );
};

export default ErrorMessage;
