import React, { useState } from "react";
import { ChevronDown, X, Plus } from "lucide-react";

interface ContactTagsProps {
  selectedTags: string[];
  setSelectedTags: React.Dispatch<React.SetStateAction<string[]>>;
}

const ContactTags: React.FC<ContactTagsProps> = ({
  selectedTags,
  setSelectedTags,
}) => {
  const [isTagDropdownOpen, setIsTagDropdownOpen] = useState<boolean>(false);
  const [customTag, setCustomTag] = useState<string>("");
  const tagOptions = ["Important", "Work", "Personal", "Project"];

  return (
    <div>
      <label className="block text-gray-500 dark:text-gray-300 text-lg font-semibold mb-2">
        Tags
      </label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsTagDropdownOpen(!isTagDropdownOpen)}
          className="w-full text-left border border-gray-300 dark:border-gray-600 rounded-lg p-3 flex bg-gray-50 dark:bg-gray-700 justify-between items-center"
        >
          Select a tag
          <ChevronDown
            className={`w-5 h-5 transform transition-transform ${isTagDropdownOpen ? "rotate-180" : ""
              }`}
          />
        </button>

        {isTagDropdownOpen && (
          <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border rounded-lg shadow-lg dark:border-gray-500">
            <div className="p-2">
              <div className="mb-2 flex">
                <input
                  type="text"
                  value={customTag}
                  onChange={(e) => setCustomTag(e.target.value)}
                  placeholder="Add custom tag..."
                  className="flex-grow border border-gray-300 dark:border-gray-600 rounded-l-lg !rounded-r-none p-2 text-sm bg-gray-50 dark:bg-gray-700 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (customTag.trim() && !selectedTags.includes(customTag.trim())) {
                      setSelectedTags([...selectedTags, customTag.trim()]);
                      setCustomTag("");
                    }
                  }}
                  className="bg-primary-600 text-white rounded-r-lg px-3 hover:bg-primary-700 flex items-center"
                >
                  <Plus size={16} />
                </button>
              </div>
              <div className="max-h-40 overflow-y-auto">
                <p className="px-3 py-1 text-xs text-gray-500 dark:text-gray-300 font-medium">Predefined Tags</p>
                {tagOptions.map((tag) => (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => {
                      if (!selectedTags.includes(tag)) {
                        setSelectedTags([...selectedTags, tag]);
                      }
                      setIsTagDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md text-sm dark:text-white"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mt-2">
        {selectedTags.map((tag, index) => (
          <div
            key={index}
            className="flex items-center gap-2 bg-white dark:bg-gray-600 px-3 py-1.5 rounded-full shadow-sm"
          >
            <span className="text-sm dark:text-white">{tag}</span>
            <X
              className="w-4 h-4 cursor-pointer text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-200"
              onClick={() =>
                setSelectedTags((tags) =>
                  tags.filter((_, i) => i !== index)
                )
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ContactTags;
