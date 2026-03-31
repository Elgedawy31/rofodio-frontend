import React from "react";
import { Loader2, Trash2, Edit, Plus, X } from "lucide-react";

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (e: React.MouseEvent<HTMLButtonElement>) => void;
  title?: string;
  message?: string;
  status?: "idle" | "loading" | "succeeded" | "failed" |"updating";
  type?: "delete" | "edit" | "add";
}

interface ModalConfig {
  icon: React.ReactElement;
  buttonColor: string;
  buttonText: string;
  loadingText: string;
}

function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  status,
  type = "delete",
}: ConfirmationModalProps) {
  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>): void => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const isLoading = status === "loading";

  // Define icon, colors, and button text based on type
  const getModalConfig = (): ModalConfig => {
    switch (type.toLowerCase()) {
      case "edit":
        return {
          icon: <Edit className="text-blue-500 w-10 h-10" />,
          buttonColor: isLoading
            ? "bg-blue-400"
            : "bg-blue-500 hover:bg-blue-700",
          buttonText: "Edit",
          loadingText: "Editing...",
        };
      case "add":
        return {
          icon: <Plus className="text-green-500 w-10 h-10" />,
          buttonColor: isLoading
            ? "bg-green-400"
            : "bg-green-500 hover:bg-green-700",
          buttonText: "Add",
          loadingText: "Adding...",
        };
      case "delete":
      default:
        return {
          icon: <Trash2 className="text-red-500 w-10 h-10" />,
          buttonColor: isLoading ? "bg-red-400" : "bg-red-800 hover:bg-red-700",
          buttonText: "Delete",
          loadingText: "Deleting...",
        };
    }
  };

  const { icon, buttonColor, buttonText, loadingText } = getModalConfig();

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-[99999999999999999]"
      onClick={handleOverlayClick}
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg py-6 px-10 w-[500px] flex flex-col items-center">
        <div className="flex justify-between w-full items-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
            {title || `${buttonText} Item`}
          </h3>
          <span
            className=" rounded-full w-8 h-8 flex justify-center items-center cursor-pointer"
            onClick={onClose}
          >
            <X className="text-gray-900 dark:text-gray-200" size={20} />
          </span>
        </div>
        <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4">
          {icon}
        </div>
        <p className="text-gray-500 dark:text-gray-300 text-center mb-6">
          {message ||
            `Are you sure you want to ${buttonText.toLowerCase()} this item?`}
        </p>
        <div className="flex justify-center gap-3 w-full">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 px-4 py-2 max-w-40 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
              e.stopPropagation();
              onConfirm(e);
            }}
            disabled={isLoading}
            className={`
              flex-1 px-4 py-2 max-w-40 rounded-lg
              flex items-center justify-center gap-2
              ${buttonColor}
              text-white
              cursor-pointer disabled:cursor-not-allowed
            `}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{loadingText}</span>
              </>
            ) : (
              buttonText
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmationModal;
