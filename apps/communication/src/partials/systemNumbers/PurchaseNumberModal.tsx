import React, { ReactNode } from "react";
import { Loader2, ShoppingCart, X } from "lucide-react";

interface PurchaseNumberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  status?: string;
}

function PurchaseNumberModal({ isOpen, onClose, onConfirm, status }: PurchaseNumberModalProps) {
  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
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
            Purchase Number
          </h3>
          <span
            className="bg-primary-50 dark:bg-primary-800/50 dark:hover:bg-primary-700 hover:bg-primary-200 rounded-full w-8 h-8 flex justify-center items-center "
            onClick={onClose}
          >
            <X className="text-primary-900 dark:text-primary-200" size={20} />
          </span>
        </div>
        <div className="w-12 h-12 rounded-full  flex items-center justify-center mb-4">
          <ShoppingCart className="text-green-500 w-10 h-10" />
        </div>
        <p className="text-gray-500 dark:text-gray-300 dark:text-gray-300 text-center mb-6">
          Are you sure you want to purchase this number?
        </p>
        <div className="flex justify-center gap-3 w-full">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 max-w-40 border border-gray-300 dark:border-gray-600 rounded-full hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={`
        flex-1 px-4 py-2 max-w-40 rounded-full
        flex items-center justify-center gap-2
        ${isLoading
                ? "bg-green-400 cursor-not-allowed"
                : "bg-green-500 hover:bg-green-700"
              }
        text-white
      `}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Purchasing...</span>
              </>
            ) : (
              "Purchase"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PurchaseNumberModal;
