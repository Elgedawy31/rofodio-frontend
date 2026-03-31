import React from "react";

export interface ContactActionButtonsProps {
  onCancel: () => void;
  onSubmit: () => void;
  isLoading: boolean;
  buttonText?: string;
  loadingText?: string;
}

const ContactActionButtons: React.FC<ContactActionButtonsProps> = ({
  onCancel,
  onSubmit,
  isLoading,
  buttonText = "Save Changes",
  loadingText = "Saving..."
}) => {
  return (
    <div className="flex justify-end gap-4 mt-4">
      <button
        className="px-6 py-2 text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-gray-600 rounded-full hover:bg-gray-50 dark:hover:bg-gray-800"
        onClick={onCancel}
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onSubmit}
        disabled={isLoading}
        className={`px-6 py-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 flex items-center gap-2 ${isLoading
          ? "opacity-50 cursor-not-allowed"
          : ""
          }`}
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            <span>{loadingText}</span>
          </>
        ) : (
          buttonText
        )}
      </button>
    </div>
  );
};

export default ContactActionButtons;
