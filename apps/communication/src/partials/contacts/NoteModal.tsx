import React, { useState } from "react";
import { Send, X } from "lucide-react";
import { useDispatch } from "react-redux";
import { ThunkDispatch, AnyAction } from "@reduxjs/toolkit";
import showToast from "@rofodio/utils/show-toast";
import { addNote, fetchContactById } from "@rofodio/store/contacts-slice";

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  contactId: string;
}

const NoteModal: React.FC<NoteModalProps> = ({ isOpen, onClose, contactId }) => {
  if (!isOpen) return null;

  const dispatch = useDispatch<ThunkDispatch<any, unknown, AnyAction>>();
  const [noteContent, setNoteContent] = useState<string>("");
  const [noteCategory, setNoteCategory] = useState<string>("");
  const [showErrors, setShowErrors] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleAddNote = async () => {
    setShowErrors(true);

    if (!noteContent || !noteCategory) {
      return;
    }

    setIsSubmitting(true);

    try {
      await dispatch(
        addNote({
          id: contactId,
          contactNote: {
            content: noteContent,
            category: noteCategory,
          },
        } as any)
      ).unwrap();

      await dispatch(fetchContactById(contactId));
      setNoteContent("");
      setNoteCategory("");
      setShowErrors(false);
      showToast("Note added successfully", "success");
      onClose();
    } catch (error: any) {
      console.error("Failed to add a note:", error);
      showToast(error?.message || "An unexpected error occurred", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50" onClick={(e) => e.stopPropagation()}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
            Add Note
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 dark:text-gray-300 dark:hover:text-gray-300"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Category
              </label>
              <select
                value={noteCategory}
                onChange={(e) => setNoteCategory(e.target.value)}
                className={`w-full border ${showErrors && !noteCategory
                  ? "border-red-500"
                  : "border-gray-300 dark:border-gray-600"
                  } rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white`}
              >
                <option className='dark:bg-gray-800' value="">Select a category</option>
                <option className='dark:bg-gray-800' value="General">General</option>
                <option className='dark:bg-gray-800' value="Meeting">Meeting</option>
                <option className='dark:bg-gray-800' value="Follow-up">Follow-up</option>
                <option className='dark:bg-gray-800' value="Important">Important</option>
              </select>
              {showErrors && !noteCategory && (
                <p className="text-red-500 text-sm mt-1">
                  Category is required
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Note
              </label>
              <textarea
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                className={`w-full border ${showErrors && !noteContent
                  ? "border-red-500"
                  : "border-gray-300 dark:border-gray-600"
                  } rounded-lg px-3 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white`}
                rows={5}
                placeholder="Add a note about this contact..."
              ></textarea>
              {showErrors && !noteContent && (
                <p className="text-red-500 text-sm mt-1">
                  Note content is required
                </p>
              )}
            </div>
            <div className="flex justify-end">
              <button
                onClick={handleAddNote}
                disabled={isSubmitting}
                className={`px-4 py-2 rounded-lg flex items-center gap-2 ${isSubmitting || (showErrors && (!noteContent || !noteCategory))
                  ? "bg-gray-300 text-gray-500 dark:text-gray-300 dark:bg-gray-600 dark:text-gray-400 cursor-not-allowed"
                  : "bg-primary-600 text-white hover:bg-primary-700"
                  }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Adding...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Add Note
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteModal;
