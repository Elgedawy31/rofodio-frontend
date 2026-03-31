import { ChevronDown, X } from 'lucide-react';
import React, { useState } from 'react';

interface AddTagProps {
  selectedTags: string[];
  setSelectedTags: React.Dispatch<React.SetStateAction<string[]>>;
  availableTags: string[];
}

function AddTag({ selectedTags, setSelectedTags, availableTags }: AddTagProps) {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const addTag = (tagOption: string) => {
        if (!selectedTags.includes(tagOption)) {
            setSelectedTags([...selectedTags, tagOption]);
        }
        setIsDropdownOpen(false);
    };

    const removeTag = (index: number) => {
        const newTags = selectedTags.filter((_, i) => i !== index);
        setSelectedTags(newTags);
    };

    return (
        <div className="mb-6">
            <div className="relative">
                <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="w-full text-left border dark:border-gray-500 rounded-lg p-3 flex justify-between items-center"
                >
                    Select a tag
                    <ChevronDown className={`w-5 h-5 transform transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isDropdownOpen && (
                    <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border rounded-lg shadow-lg dark:border-gray-500">
                        <div className="max-h-60 overflow-y-auto">
                            <div className="p-2">
                                {availableTags.map((tag) => (
                                    <button
                                        key={tag}
                                        onClick={() => addTag(tag)}
                                        className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-md text-sm"
                                    >
                                        {tag}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {selectedTags.length > 0 && (
                    <div className="p-2 mb-2 min-h-[40px] flex flex-wrap gap-2">
                        {selectedTags.map((tag, index) => (
                            <span
                                key={index}
                                className="bg-primary-100 dark:bg-slate-700 rounded-md px-3 py-2 text-sm flex items-center gap-2"
                            >
                                {tag}
                                <X
                                    className="w-4 h-4 cursor-pointer hover:text-red-500"
                                    onClick={() => removeTag(index)}
                                />
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default AddTag;
