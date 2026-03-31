export default function ThankYouPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-800 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-gray-900 p-8 rounded-xl shadow-lg dark:border dark:border-gray-700">
        {/* Success Icon */}
        <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full mx-auto flex items-center justify-center">
          <svg
            className="w-8 h-8 text-green-500 dark:text-green-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        {/* Thank You Message */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Booking Confirmed!
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Thank you for scheduling a meeting. You can close this page now.
          </p>
        </div>

        {/* Next Steps */}
        {/* <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">Next Steps:</h2>
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-gray-600">
              <Mail className="w-5 h-5 text-primary-500" />
              <span>Check your email for meeting details</span>
            </div>
            <div className="flex items-center gap-3 text-gray-600">
              <Calendar className="w-5 h-5 text-primary-500" />
              <span>Add the meeting to your calendar</span>
            </div>
          </div>
        </div> */}

        {/* Actions */}
        {/* <div className="space-y-4 pt-4">
          <Link 
            to="/"
            className="flex items-center justify-center gap-2 w-full bg-primary-500 text-white py-2 px-4 rounded-lg hover:bg-primary-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Home
          </Link>
          
          <button
            onClick={() => window.location.reload()}
            className="w-full border border-gray-300 text-gray-600 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Book Another Meeting
          </button>
        </div> */}

        {/* Support Link */}
        {/* <p className="text-center text-sm text-gray-500">
          Need help? {' '}
          <a href="/contact" className="text-primary-500 hover:text-primary-600">
            Contact support
          </a>
        </p> */}
      </div>
    </div>
  );
}
