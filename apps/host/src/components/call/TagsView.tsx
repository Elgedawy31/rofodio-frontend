import React, { useState, useRef, KeyboardEvent } from "react";
import { ArrowBigLeft, Plus } from "lucide-react";
import axios from "axios";
import { getAuthHeaders } from "../../../../../packages/ui/UiUtils";
import showToast from "../../../../../packages/ui/components/showToast";


interface TagsViewProps {
  view: string;
  setView: (view: string) => void;
  callSid: string;
  selectedTags: string[];
  setSelectedTags: React.Dispatch<React.SetStateAction<string[]>>;
  isDropdownOpen: boolean;
  setIsDropdownOpen: React.Dispatch<React.SetStateAction<boolean>>;
  tagOptions: string[];
}

const TagsView: React.FC<TagsViewProps> = ({
  view,
  setView,
  callSid,
  selectedTags,
  setSelectedTags,
  isDropdownOpen,
  setIsDropdownOpen,
  tagOptions,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customTag, setCustomTag] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function addTagOnCall(callSid: string, newTags: string[]) {
    if (!callSid) {
      console.error("Call ID is required");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.put(
        `${import.meta.env.VITE_API_BASE_URL}/phone/calls/${callSid}/tags`,
        { tags: newTags },
        getAuthHeaders()
      );
      console.log("Tags updated successfully:", response.data);
      showToast("Tags updated successfully", "success");
    } catch (error) {
      console.error("Error updating tags for call:", error);
      showToast(`Failed to update tags for call : ${error}`, "error");
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleAddCustomTag = () => {
    if (isSubmitting || !customTag.trim()) return;

    // Check if tag already exists
    if (selectedTags.includes(customTag.trim())) {
      showToast("Tag already exists", "error");
      return;
    }

    const newTags = [...selectedTags, customTag.trim()];
    setSelectedTags(newTags);
    addTagOnCall(callSid, newTags);
    setCustomTag("");

    // Focus back on input after adding
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCustomTag();
    }
  };


  return (
    <div
      className={`absolute inset-0 transform transition-transform duration-300 flex justify-center items-center ${view === "tags" ? "translate-x-0" : "translate-x-full"
        }`}
    >

      <div className="flex flex-col  w-full px-5 pb-6  mt-[10%]">
        <div className="flex w-full items-center justify-start gap-2 mb-2">
          <button
            onClick={() => setView("controls")}
            className="self-center text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
            disabled={isSubmitting}
          >
            <ArrowBigLeft size={28} />
          </button>
          <h3 className="text-md font-medium">Manage Tags</h3>
        </div>

        <div className="space-y-4">
          {/* Custom tag input */}
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="text"
              value={customTag}
              onChange={(e) => setCustomTag(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Add a custom tag..."
              className={`flex-1 px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
              disabled={isSubmitting}
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleAddCustomTag();
              }}
              disabled={isSubmitting || !customTag.trim()}
              className={`p-2 rounded-full ${isSubmitting || !customTag.trim()
                ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed'
                : 'bg-primary-100 text-primary-600 hover:bg-primary-200'
                }`}
            >
              <Plus size={20} />
            </button>
          </div>

          {/* Tags container */}
          <div className="relative tags-container">
            <div
              className={`w-full border border-gray-200 dark:border-gray-500 rounded-lg p-2 bg-white dark:bg-gray-900 flex flex-wrap gap-2 min-h-10 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : 'cursor-text'}`}
              onClick={() => !isSubmitting && setIsDropdownOpen(!isDropdownOpen)}
            >
              {selectedTags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1 px-3 py-1 bg-primary-50 text-primary-600 rounded-md text-xs"
                >
                  {tag}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isSubmitting) return;

                      const newTags = selectedTags.filter(
                        (t) => t !== tag
                      );
                      setSelectedTags(newTags);
                      addTagOnCall(callSid, newTags);
                    }}
                    className={`ml-1 ${isSubmitting ? 'text-gray-400 cursor-not-allowed' : 'hover:text-primary-800'}`}
                    disabled={isSubmitting}
                  >
                    x
                  </button>
                </span>
              ))}
            </div>
            {isDropdownOpen && (
              <div className="absolute top-full left-0 w-full mt-1 border border-gray-200 dark:border-gray-500 rounded-lg bg-white dark:bg-gray-900 shadow-lg z-10">
                {tagOptions
                  .filter((tag) => !selectedTags.includes(tag))
                  .map((tag) => (
                    <div
                      key={tag}
                      className={`px-4 py-1 text-sm rounded-md ${isSubmitting ? 'text-gray-400 cursor-not-allowed' : 'hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer'}`}
                      onClick={() => {
                        if (isSubmitting) return;

                        const newTags = [...selectedTags, tag];
                        setSelectedTags(newTags);
                        addTagOnCall(callSid, newTags);
                        setIsDropdownOpen(false);
                      }}
                    >
                      {tag}
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>

    </div >
  );
};

export default TagsView;
