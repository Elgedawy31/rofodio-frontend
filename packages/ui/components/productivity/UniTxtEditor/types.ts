import { ReactNode } from 'react';

// Text editor features
export interface TextEditorFeatures {
  formatting?: boolean;
  lists?: boolean;
  headings?: boolean;
  links?: boolean;
  mentions?: boolean;
  alignment?: boolean;
  code?: boolean;
  emojis?: boolean;
  images?: boolean;
}

// Default features configuration
export const defaultFeatures: TextEditorFeatures = {
  formatting: true,
  lists: true,
  headings: true,
  links: true,
  mentions: true,
  alignment: true,
  code: true,
  emojis: true,
  images: true,
};

// Mention suggestion type
export interface MentionSuggestion {
  id: string;
  name: string;
  avatar?: string;
}

// Mention suggestions props
export interface MentionSuggestionsProps {
  items: MentionSuggestion[];
  position: { top: number; left: number };
  onSelect: (item: MentionSuggestion) => void;
  selectedIndex?: number;
  isInModal?: boolean;
  containerRef?: HTMLElement | null;
}

// Link popover props
export interface LinkPopoverProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  url: string;
  setUrl: (url: string) => void;
  selectedText?: string;
  isActive: boolean;
  onRemove: () => void;
  onCancel: () => void;
  onSave: () => void;
  portalContainer?: HTMLElement | null;
}

// Main editor props
export interface UniTxtEditorProps {
  content?: string;
  onChange?: (content: string) => void;
  placeholder?: string;
  className?: string;
  readOnly?: boolean;
  minHeight?: string;
  maxHeight?: string;
  label?: ReactNode;
  errorMessage?: ReactNode;
  isInvalid?: boolean;
  isRequired?: boolean;
  helperText?: ReactNode;
  mentionSuggestions?: MentionSuggestion[];
  features?: TextEditorFeatures;
  portalContainer?: HTMLElement | null;
}
