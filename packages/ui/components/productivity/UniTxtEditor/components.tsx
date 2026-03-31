import React from 'react';
import { Button, Tooltip, Popover, PopoverTrigger, PopoverContent, Input, Avatar } from "@heroui/react";
import {
  Bold, Italic, Underline as UnderlineIcon, List, ListOrdered,
  CheckSquare, Heading1, Heading2, Heading3, Link as LinkIcon,
  AtSign, AlignLeft, AlignCenter, AlignRight,
  Code, Undo, Redo, X, Check, Smile
} from 'lucide-react';
import { MentionSuggestionsProps, LinkPopoverProps } from './types';

// Default toolbar button styles
export const toolbarButtonClass = (isActive: boolean) =>
  isActive ? 'bg-gray-200 dark:bg-gray-700' : '';

// Toolbar divider component
export const ToolbarDivider: React.FC = () => (
  <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-1" />
);

// Mention suggestion component
export const MentionSuggestions: React.FC<MentionSuggestionsProps> = ({
  items,
  position,
  onSelect,
  selectedIndex = 0
}) => (
  <div
    className="mention-popover bg-white dark:bg-gray-800 shadow-xl border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
    style={{
      top: `${position.top}px`,
      left: `${position.left}px`,
      position: 'fixed', // Use fixed instead of absolute for better positioning
      width: '300px',
      zIndex: 99999, // Extremely high z-index to ensure it's on top of everything
    }}
  >
    {/* GitHub-like header */}
    <div className="bg-gray-50 dark:bg-gray-900 px-3 py-2 border-b border-gray-200 dark:border-gray-700">
      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Mention a team member</h3>
    </div>

    <div className="py-1 max-h-60 overflow-y-auto">
      {items.length === 0 ? (
        <div className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400 text-center">
          <AtSign size={18} className="mx-auto mb-2 text-gray-400" />
          No users found
        </div>
      ) : (
        items.map((item, index) => (
          <button
            key={item.id}
            className={`w-full text-left px-3 py-2 text-sm flex items-center gap-2 transition-colors ${index === selectedIndex
                ? 'bg-primary-100 dark:bg-primary-900/30'
                : 'hover:bg-primary-50 dark:hover:bg-primary-900/20'
              }`}
            onClick={() => onSelect(item)}
          >
            <Avatar
              src={item.avatar || ''}
              name={item.name}
              size="sm"
              className="flex-shrink-0 border border-gray-200 dark:border-gray-700"
            />
            <span className="font-medium">{item.name}</span>
            {index === selectedIndex && (
              <span className="ml-auto text-primary-600 dark:text-primary-400 text-xs">
                Enter ↵
              </span>
            )}
          </button>
        ))
      )}
    </div>

    {/* GitHub-like footer with hint */}
    <div className="bg-gray-50 dark:bg-gray-900 px-3 py-2 border-t border-gray-200 dark:border-gray-700 text-xs text-gray-500 dark:text-gray-400">
      Press <kbd className="px-1 py-0.5 bg-gray-200 dark:bg-gray-700 rounded">↑</kbd> <kbd className="px-1 py-0.5 bg-gray-200 dark:bg-gray-700 rounded">↓</kbd> to navigate and <kbd className="px-1 py-0.5 bg-gray-200 dark:bg-gray-700 rounded">Enter</kbd> to select
    </div>
  </div>
);

// Link popover component
export const LinkPopover: React.FC<LinkPopoverProps> = ({
  isOpen,
  onOpenChange,
  url,
  setUrl,
  selectedText,
  isActive,
  onRemove,
  onCancel,
  onSave,
  portalContainer,
}) => (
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
        className={isActive ? 'bg-gray-200 dark:bg-gray-700' : ''}
      >
        <LinkIcon size={18} />
      </Button>
    </PopoverTrigger>
    <PopoverContent>
      <div className="p-2 w-72">
        <h3 className="text-sm font-medium mb-2">
          {isActive ? 'Edit link' : 'Add link'}
        </h3>

        {selectedText && (
          <div className="mb-2 text-sm text-gray-600 dark:text-gray-400">
            Text: {selectedText}
          </div>
        )}

        <Input
          label="URL"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="mb-3"
          variant="bordered"
          size="sm"
          autoFocus
        />

        <div className="flex justify-between">
          {isActive && (
            <Button
              size="sm"
              color="danger"
              variant="flat"
              onPress={onRemove}
              startContent={<X size={16} />}
            >
              Remove
            </Button>
          )}

          <div className="flex gap-2 ml-auto">
            <Button
              size="sm"
              variant="flat"
              onPress={onCancel}
            >
              Cancel
            </Button>

            <Button
              size="sm"
              color="primary"
              onPress={onSave}
              startContent={<Check size={16} />}
            >
              {isActive ? 'Update' : 'Add'}
            </Button>
          </div>
        </div>
      </div>
    </PopoverContent>
  </Popover>
);

// Formatting buttons component
export const FormattingButtons: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({ editor, portalContainer }) => (
  <>
    <Tooltip content="Bold" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().toggleBold().run()}
        className={toolbarButtonClass(editor.isActive('bold'))}
      >
        <Bold size={18} />
      </Button>
    </Tooltip>

    <Tooltip content="Italic" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().toggleItalic().run()}
        className={toolbarButtonClass(editor.isActive('italic'))}
      >
        <Italic size={18} />
      </Button>
    </Tooltip>

    <Tooltip content="Underline" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().toggleUnderline().run()}
        className={toolbarButtonClass(editor.isActive('underline'))}
      >
        <UnderlineIcon size={18} />
      </Button>
    </Tooltip>
  </>
);

// List buttons component
export const ListButtons: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({ editor, portalContainer }) => (
  <>
    <ToolbarDivider />

    <Tooltip content="Bullet List" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().toggleBulletList().run()}
        className={toolbarButtonClass(editor.isActive('bulletList'))}
      >
        <List size={18} />
      </Button>
    </Tooltip>

    <Tooltip content="Numbered List" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().toggleOrderedList().run()}
        className={toolbarButtonClass(editor.isActive('orderedList'))}
      >
        <ListOrdered size={18} />
      </Button>
    </Tooltip>

    <Tooltip content="Task List" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().toggleTaskList().run()}
        className={toolbarButtonClass(editor.isActive('taskList'))}
      >
        <CheckSquare size={18} />
      </Button>
    </Tooltip>
  </>
);

// Heading buttons component
export const HeadingButtons: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({ editor, portalContainer }) => (
  <>
    <ToolbarDivider />

    <Tooltip content="Heading 1" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={toolbarButtonClass(editor.isActive('heading', { level: 1 }))}
      >
        <Heading1 size={18} />
      </Button>
    </Tooltip>

    <Tooltip content="Heading 2" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={toolbarButtonClass(editor.isActive('heading', { level: 2 }))}
      >
        <Heading2 size={18} />
      </Button>
    </Tooltip>

    <Tooltip content="Heading 3" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={toolbarButtonClass(editor.isActive('heading', { level: 3 }))}
      >
        <Heading3 size={18} />
      </Button>
    </Tooltip>
  </>
);

// Mention button component
export const MentionButton: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({ editor, portalContainer }) => (
  <Tooltip content="Mention a team member" portalContainer={portalContainer || undefined}>
    <Button
      isIconOnly
      size="sm"
      variant="light"
      className="relative hover:bg-primary-100 dark:hover:bg-primary-900/30 text-primary-600 dark:text-primary-400"
      onPress={() => {
        // Focus the editor first
        editor.commands.focus();

        // Insert @ character only once
        editor.commands.insertContent('@');

        // Manually trigger the mention suggestions
        // This approach doesn't insert a second @ character
        const { state } = editor;
        const { selection } = state;
        const { from } = selection;

        // Force the editor to update and recognize the @ character
        editor.view.dispatch(editor.state.tr.insertText('', from, from));
      }}
    >
      <AtSign size={18} />
      <span className="absolute -top-1 -right-1 flex h-3 w-3">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-3 w-3 bg-primary-500"></span>
      </span>
    </Button>
  </Tooltip>
);

// Alignment buttons component
export const AlignmentButtons: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({ editor, portalContainer }) => (
  <>
    <ToolbarDivider />

    <Tooltip content="Align Left" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().setTextAlign('left').run()}
        className={toolbarButtonClass(editor.isActive({ textAlign: 'left' }))}
      >
        <AlignLeft size={18} />
      </Button>
    </Tooltip>

    <Tooltip content="Align Center" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().setTextAlign('center').run()}
        className={toolbarButtonClass(editor.isActive({ textAlign: 'center' }))}
      >
        <AlignCenter size={18} />
      </Button>
    </Tooltip>

    <Tooltip content="Align Right" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().setTextAlign('right').run()}
        className={toolbarButtonClass(editor.isActive({ textAlign: 'right' }))}
      >
        <AlignRight size={18} />
      </Button>
    </Tooltip>
  </>
);

// Code button component
export const CodeButton: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({ editor, portalContainer }) => (
  <>
    <ToolbarDivider />

    <Tooltip content="Code" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().toggleCode().run()}
        className={toolbarButtonClass(editor.isActive('code'))}
      >
        <Code size={18} />
      </Button>
    </Tooltip>
  </>
);

// Undo/redo buttons component
export const UndoRedoButtons: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({ editor, portalContainer }) => (
  <div className="ml-auto flex gap-1">
    <Tooltip content="Undo" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().undo().run()}
        isDisabled={!editor.can().undo()}
      >
        <Undo size={18} />
      </Button>
    </Tooltip>

    <Tooltip content="Redo" portalContainer={portalContainer || undefined}>
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.chain().focus().redo().run()}
        isDisabled={!editor.can().redo()}
      >
        <Redo size={18} />
      </Button>
    </Tooltip>
  </div>
);

// Emoji picker component
export interface EmojiPickerProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSelect: (emoji: string) => void;
  portalContainer?: HTMLElement | null;
}

// Categorized emojis for a better user experience
export const emojiCategories = {
  Smileys: [
    '😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇',
    '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚',
    '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩',
    '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣',
    '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬',
    '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗',
    '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑'
  ],
  Gestures: [
    '👍', '👎', '👊', '✊', '🤛', '🤜', '👏', '🙌', '👐', '🤲',
    '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾', '🖐️', '✋', '🤚',
    '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🫰', '🤟', '🤘', '👋'
  ],
  Celebration: [
    '🎉', '🎊', '🎈', '🎂', '🎁', '🥳', '🍾', '🥂', '🍻', '🍺',
    '🍷', '🍸', '🍹', '🥃', '🧁', '🍰', '🪅', '🪩'
  ],
  'Hearts & Symbols': [
    '❤️', '🧡', '💛', '💚', '💙', '💜', '🤎', '🖤', '🤍', '💔',
    '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '💟',
    '💯', '✅', '❌', '❓', '❗', '💤', '💢', '💬', '👁️‍🗨️', '🗯️'
  ],
  Animals: [
    '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯',
    '🦁', '🐮', '🐷', '🐸', '🐵', '🙈', '🙉', '🙊', '🐔', '🐧'
  ],
  Food: [
    '🍎', '🍊', '🍌', '🍉', '🍇', '🍓', '🫐', '🍒', '🥝', '🥑',
    '🥦', '🍅', '🍞', '🧀', '🍗', '🍔', '🍟', '🍕', '🌭', '🥪'
  ],
  Weather: [
    '☀️', '🌤️', '⛅', '🌥️', '☁️', '🌦️', '🌧️', '⛈️', '🌩️', '🌨️',
    '❄️', '🌬️', '🌪️', '🌈', '🔥', '💧', '🌊'
  ],
  'Travel & Places': [
    '🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐',
    '🚚', '🚛', '🚜', '✈️', '🚀', '🛸', '🚁', '🚂', '🚆', '🚉'
  ],
  'Tech & Tools': [
    '💻', '🖥️', '🖨️', '⌨️', '🖱️', '🕹️', '📱', '📲', '☎️', '📞',
    '🔋', '🔌', '💡', '🔦', '🧯', '🛠️', '🧰', '🔧', '🔨', '📡'
  ]
};

// Get all emojis for quick access
const allEmojis = Object.values(emojiCategories).flat();

export const EmojiPicker: React.FC<EmojiPickerProps> = ({
  isOpen,
  onOpenChange,
  onSelect,
  portalContainer,
}) => {
  const [activeCategory, setActiveCategory] = React.useState<string>("Smileys");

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
                className={`px-2 py-1 text-xs whitespace-nowrap rounded-md mr-1 ${activeCategory === category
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
                onClick={() => {
                  onSelect(emoji);
                  onOpenChange(false);
                }}
              >
                {emoji}
              </button>
            ))}
          </div>

          {/* Recently used section */}
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Frequently used</p>
            <div className="flex flex-wrap gap-1">
              {emojiCategories.Smileys.slice(0, 8).map((emoji: string, index: number) => (
                <button
                  key={`recent-${index}`}
                  className="w-7 h-7 flex items-center justify-center text-md hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                  onClick={() => {
                    onSelect(emoji);
                    onOpenChange(false);
                  }}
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

// Emoji button component
export const EmojiButton: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({ editor, portalContainer }) => {
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = React.useState(false);

  const handleEmojiSelect = (emoji: string) => {
    editor.commands.focus();
    editor.commands.insertContent(emoji);
  };

  return (
    <>
      <ToolbarDivider />
      <EmojiPicker
        isOpen={isEmojiPickerOpen}
        onOpenChange={setIsEmojiPickerOpen}
        onSelect={handleEmojiSelect}
        portalContainer={portalContainer}
      />
    </>
  );
};

// Bubble menu formatting buttons
export const BubbleMenuButtons: React.FC<{
  editor: any,
  enabledFeatures: { formatting?: boolean, links?: boolean },
  portalContainer?: HTMLElement | null
}> = ({ editor, enabledFeatures, portalContainer }) => (
  <>
    {enabledFeatures.formatting && (
      <>
        <Button
          isIconOnly
          size="sm"
          variant="light"
          onPress={() => editor.chain().focus().toggleBold().run()}
          className={toolbarButtonClass(editor.isActive('bold'))}
        >
          <Bold size={16} />
        </Button>

        <Button
          isIconOnly
          size="sm"
          variant="light"
          onPress={() => editor.chain().focus().toggleItalic().run()}
          className={toolbarButtonClass(editor.isActive('italic'))}
        >
          <Italic size={16} />
        </Button>

        <Button
          isIconOnly
          size="sm"
          variant="light"
          onPress={() => editor.chain().focus().toggleUnderline().run()}
          className={toolbarButtonClass(editor.isActive('underline'))}
        >
          <UnderlineIcon size={16} />
        </Button>
      </>
    )}

    {enabledFeatures.links && (
      <Button
        isIconOnly
        size="sm"
        variant="light"
        onPress={() => editor.commands.toggleLink()}
        className={toolbarButtonClass(editor.isActive('link'))}
      >
        <LinkIcon size={16} />
      </Button>
    )}
  </>
);
