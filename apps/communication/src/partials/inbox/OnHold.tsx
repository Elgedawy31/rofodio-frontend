import React from 'react';

const OnHold = ({ status = 'in-review' }) => {
  return (
    <div className="max-w-md mx-auto p-8 my-10 bg-white dark:bg-gray-800 rounded-lg shadow-md text-center transition-colors duration-300">
      {status === 'in-review' ? (
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full">
            <svg
              className="w-8 h-8 text-blue-500 dark:text-blue-300 animate-spin"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
            Your submission is under review
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Thank you for submitting the form. Our team is currently reviewing your information.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-100 dark:bg-amber-900 rounded-full">
            <svg
              className="w-8 h-8 text-amber-500 dark:text-amber-300"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
            Your submission is on hold
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            We've received your information but need more time to process it. We'll notify you when there's an update.
          </p>
        </div>
      )}
    </div>
  );
};

export default OnHold;