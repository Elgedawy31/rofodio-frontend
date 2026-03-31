import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Message } from "@rofodio/types/messages";

interface EditMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (messageId: string, content: string) => void;
  floating: boolean;
  message: Message | null;
}

export default function EditMessageModal({
  isOpen,
  onClose,
  onSubmit,
  floating,
  message,
}: EditMessageModalProps) {
  const [content, setContent] = useState("");

  useEffect(() => {
    if (message) {
      setContent(message.content);
    }
  }, [message]);

  const handleSubmit = () => {
    if (!message?.id) return;
    onSubmit(message.id, content);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 bg-black/10 z-50 transition-opacity overflow-x-hidden">
      <div
        className={`overflow-y-scroll custom-scrollbar absolute ${
          floating
            ? "bottom-16 w-full"
            : "top-[50%] left-[50%] transform -translate-x-1/2 -translate-y-1/2 min-w-[400px]"
        } bg-white dark:bg-gray-800/95 rounded-xl transform transition-transform duration-300 ease-in-out `}
      >
        <div className="p-4 overflow-x-hidden">
          <div
            className={`flex justify-between items-center ${
              floating ? "mb-2" : "mb-4"
            } `}
          >
            {floating ? null : (
              <h2 className="text-xl font-semibold dark:text-gray-200">
                Edit Message
              </h2>
            )}
            <button
              onClick={onClose}
              className={` text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200`}
            >
              <X className={`${floating ? "w-4 h-4" : "w-6 h-6"} `} />
            </button>
          </div>

          <div className={`${floating ? "space-y-1" : "space-y-4"} `}>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full h-32 px-3 py-2 text-sm bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:border-primary-500 dark:focus:border-primary-500 resize-none"
              placeholder="Type your message..."
            />

            <div className="flex justify-end space-x-2">
              <button
                onClick={onClose}
                className={`${
                  floating ? "px-2 py-1 text-xs" : "px-4 py-2 text-sm"
                }  font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700`}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!content.trim()}
                className={`${
                  floating ? "px-2 py-1 text-xs" : "px-4 py-2 text-sm"
                }  font-medium text-white rounded-md ${
                  !content.trim()
                    ? "bg-primary-400 cursor-not-allowed"
                    : "bg-primary-600 hover:bg-primary-700"
                }`}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
