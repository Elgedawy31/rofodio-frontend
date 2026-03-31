import React, { useState } from 'react';
import { Button, Popover, PopoverTrigger, PopoverContent, Tooltip } from "@heroui/react";
import { Smile } from 'lucide-react';
import { emojiCategories, frequentlyUsedEmojis } from './emojiData';
import { ToolbarDivider } from './ToolbarButtons';

export interface EmojiPickerProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSelect: (emoji: string) => void;
  portalContainer?: HTMLElement | null;
}

export const EmojiPicker: React.FC<EmojiPickerProps> = ({
  isOpen,
  onOpenChange,
  onSelect,
  portalContainer,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>("Smileys");
  
  return (
    <Popover 
      isOpen={isOpen} 
      onOpenChange={onOpenChange}
      placement="bottom"
      portalContainer={portalContainer || undefined}
    >
      <PopoverTrigger>
        <Button
          isIconOnly
          size="sm"
          variant="light"
          className="hover:bg-yellow-100 dark:hover:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400"
          type="button" // Explicitly set button type to prevent form submission
        >
          <Smile size={18} />
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <div className="p-2 w-80">
          <h3 className="text-sm font-medium mb-2">
            Insert Emoji
          </h3>
          
          {/* Category tabs */}
          <div className="flex overflow-x-auto mb-2 pb-1 scrollbar-hide">
            {Object.keys(emojiCategories).map((category) => (
              <button
                key={category}
                className={`px-2 py-1 text-xs whitespace-nowrap rounded-md mr-1 ${
                  activeCategory === category 
                    ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 font-medium' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
                onClick={(e) => {
                  // Prevent the popover from closing when clicking category tabs
                  e.preventDefault();
                  e.stopPropagation();
                  setActiveCategory(category);
                }}
              >
                {category}
              </button>
            ))}
          </div>
          
          {/* Emoji grid */}
          <div className="grid grid-cols-8 gap-1 max-h-60 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-md p-1">
            {emojiCategories[activeCategory as keyof typeof emojiCategories].map((emoji: string, index: number) => (
              <button
                key={index}
                className="w-8 h-8 flex items-center justify-center text-lg hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                onClick={(e) => {
                  // Prevent default behavior and stop propagation to avoid form submission
                  e.preventDefault();
                  e.stopPropagation();
                  onSelect(emoji);
                  onOpenChange(false);
                }}
                type="button" // Explicitly set button type to prevent form submission
              >
                {emoji}
              </button>
            ))}
          </div>
          
          {/* Frequently used section */}
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Frequently used</p>
            <div className="flex flex-wrap gap-1">
              {frequentlyUsedEmojis.map((emoji: string, index: number) => (
                <button
                  key={`frequent-${index}`}
                  className="w-7 h-7 flex items-center justify-center text-md hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                  onClick={(e) => {
                    // Prevent default behavior and stop propagation to avoid form submission
                    e.preventDefault();
                    e.stopPropagation();
                    onSelect(emoji);
                    onOpenChange(false);
                  }}
                  type="button" // Explicitly set button type to prevent form submission
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

// Emoji button component that uses the EmojiPicker
export const EmojiButton: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({ 
  editor, 
  portalContainer 
}) => {
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  
  const handleEmojiSelect = (emoji: string) => {
    editor.commands.focus();
    editor.commands.insertContent(emoji);
  };
  
  return (
    <>
      <ToolbarDivider />
      <Tooltip content="Insert emoji" portalContainer={portalContainer || undefined}>
        <EmojiPicker
          isOpen={isEmojiPickerOpen}
          onOpenChange={setIsEmojiPickerOpen}
          onSelect={handleEmojiSelect}
          portalContainer={portalContainer}
        />
      </Tooltip>
    </>
  );
};
