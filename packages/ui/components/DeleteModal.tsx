
import React from "react";
import { Loader2, Trash2, X } from "lucide-react";

export interface DeleteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (e: React.MouseEvent<HTMLButtonElement>) => void;
    title?: string;
    message?: string;
    status?: "loading" | "idle";
}

function DeleteModal({ isOpen, onClose, onConfirm, title, message, status }: DeleteModalProps) {
    if (!isOpen) return null;

    const handleOverlayClick = (e: any) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const isLoading = status === "loading";

    return (
        <div
            className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50"
            onClick={handleOverlayClick}
        >
            <div className="bg-white dark:bg-gray-800 rounded-lg py-6 px-10 w-[500px] flex flex-col items-center">
                <div className="flex justify-between w-full items-center">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                        {title || "Delete Contact"}
                    </h3>
                    <span
                        className="bg-primary-50 dark:bg-primary-800/50 dark:hover:bg-primary-700 hover:bg-primary-200 rounded-full w-8 h-8 flex justify-center items-center cursor-pointer"
                        onClick={onClose}
                    >
                        <X className="text-primary-900 dark:text-primary-200" size={20} />
                    </span>
                </div>
                <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4">
                    <Trash2 className="text-red-500 w-10 h-10" />
                </div>
                <p className="text-gray-500 dark:text-gray-300 text-center mb-6">
                    {message || "Are you sure you want to delete this Contact?"}
                </p>
                <div className="flex justify-center gap-3 w-full">
                    <button
                        onClick={onClose}
                        disabled={isLoading}
                        className="flex-1 px-4 py-2 max-w-40 border border-gray-300 dark:border-gray-600 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onConfirm(e);
                        }}
                        disabled={isLoading}
                        className={`
              flex-1 px-4 py-2 max-w-40 rounded-full
              flex items-center justify-center gap-2
              ${isLoading
                                ? "bg-red-400 cursor-not-allowed"
                                : "bg-red-500 hover:bg-red-700"
                            }
              text-white
            `}
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Deleting...</span>
                            </>
                        ) : (
                            "Delete"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}

export default DeleteModal;
