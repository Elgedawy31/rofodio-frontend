import React, { useState } from "react";
import { ArrowBigLeft } from "lucide-react";
import axios from "axios";
import { getAuthHeaders } from "../../../../../packages/ui/UiUtils";
import showToast from "../../../../../packages/ui/components/showToast";

interface NotesViewProps {
  view: string;
  setView: (view: string) => void;
  callSid: string;
  noteContent: string;
  setNoteContent: React.Dispatch<React.SetStateAction<string>>;
  noteCategory: string;
  setNoteCategory: React.Dispatch<React.SetStateAction<string>>;
}

const NotesView: React.FC<NotesViewProps> = ({
  view,
  setView,
  callSid,
  noteContent,
  setNoteContent,
  noteCategory,
  setNoteCategory,
}) => {


  const [isSubmitting, setIsSubmitting] = useState(false);

  async function addNoteOnCall(callSid: string, note: any) {
    if (!callSid) {
      console.error("Call ID is required");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/phone/calls/${callSid}/notes`,
        note,
        getAuthHeaders()
      );
      showToast("Note added successfully", "success");
    } catch (error) {
      console.error("Error adding note to call:", error);
      showToast(`Failed to add note to call: ${error}`, "error");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className={`absolute inset-0 transform transition-transform duration-300 flex justify-center items-center
          ${view === "notes" ? "translate-x-0" : "translate-x-full"
        }`}
    >

      <div className="flex flex-col w-full px-5 pb-6  mt-[50%]">
        <div className="flex w-full items-center justify-start gap-2 mb-4">
          <button
            onClick={() => setView("controls")}
            className="self-center text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
            disabled={isSubmitting}
          >
            <ArrowBigLeft size={28} />
          </button>
          <h3 className="text-md font-medium">Take Note</h3>
        </div>
        <textarea
          placeholder="Your notes"
          rows={4}
          value={noteContent}
          onChange={(e) => setNoteContent(e.target.value)}
          className={`w-full bg-transparent border border-gray-200 dark:border-gray-600 rounded-lg p-3 mb-4 text-gray-700 dark:text-gray-200 placeholder-gray-500 resize-none focus:ring-2 focus:ring-primary-500 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
          disabled={isSubmitting}
        />
        <div className="flex justify-between items-center gap-4">
          <select
            value={noteCategory}
            onChange={(e) => setNoteCategory(e.target.value)}
            className={`flex-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-2 text-gray-700 dark:text-gray-200 focus:ring-2 focus:ring-primary-500 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
            disabled={isSubmitting}
          >
            <option className='dark:bg-gray-800' value="">Select Category</option>
            <option className='dark:bg-gray-800' value="Technical">Technical</option>
            <option className='dark:bg-gray-800' value="Sales">Sales</option>
            <option className='dark:bg-gray-800' value="Support">Support</option>
            <option className='dark:bg-gray-800' value="Meeting">Meeting</option>
          </select>
          <button
            onClick={async () => {
              if (noteContent && noteCategory && callSid) {
                await addNoteOnCall(
                  callSid,
                  {
                    content: noteContent,
                    category: noteCategory,
                  }
                );
                setNoteContent("");
                setNoteCategory("");
                setView("controls");
              }
            }}
            className="whitespace-nowrap px-6 py-2 bg-primary-600 text-white rounded-full hover:bg-primary-700 disabled:opacity-50"
            disabled={!noteContent || !noteCategory || isSubmitting}
          >
            Add Note
          </button>
        </div>
      </div>
    </div >
  );
};

export default NotesView;
