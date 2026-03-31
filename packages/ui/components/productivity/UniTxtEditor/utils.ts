import { useMemo } from 'react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import Mention from '@tiptap/extension-mention';
import TextAlign from '@tiptap/extension-text-align';
import Image from '@tiptap/extension-image';
import { TextEditorFeatures, MentionSuggestion } from './types';

// Create editor extensions based on enabled features
export const createEditorExtensions = (
  enabledFeatures: TextEditorFeatures,
  placeholder: string,
  mentionSuggestions: MentionSuggestion[],
  setMentionItems: (items: MentionSuggestion[]) => void,
  mentionCommandRef: React.MutableRefObject<any>,
  editorRef: React.RefObject<HTMLDivElement>,
  setMentionPosition: (position: { top: number; left: number }) => void,
  setShowMentionPopover: (show: boolean) => void
) => {
  // Create an array of extensions with proper type
  const extensions: any[] = [
    StarterKit.configure({
      heading: enabledFeatures.headings ? {} : false,
      bulletList: enabledFeatures.lists ? {} : false,
      orderedList: enabledFeatures.lists ? {} : false,
    }),
    Placeholder.configure({ placeholder }),
  ];

  // Add formatting extensions if enabled
  if (enabledFeatures.formatting) {
    extensions.push(Underline);
    extensions.push(TextStyle);
    extensions.push(Color);
  }

  // Add list extensions if enabled
  if (enabledFeatures.lists) {
    extensions.push(TaskList);
    extensions.push(TaskItem.configure({ nested: true }));
  }

  // Add link extension if enabled
  if (enabledFeatures.links) {
    extensions.push(Link.configure({
      openOnClick: true,
      HTMLAttributes: {
        style: 'color: #3b82f6; text-decoration: underline;'
      },
    }));
  }

  // Add mention extension if enabled and suggestions are provided
  if (enabledFeatures.mentions) {
    extensions.push(Mention.configure({
      HTMLAttributes: {
        style: 'color: #0072F5; background-color: rgba(0, 114, 245, 0.1); border-radius: 0.25rem; padding: 0.125rem 0.25rem; font-weight: 500; white-space: nowrap;'
      },
      // Ensure no classes are added
      renderHTML: (props: any) => {
        return [
          'span',
          {
            ...props.HTMLAttributes,
            class: null,
            style: 'color: #0072F5; background-color: rgba(0, 114, 245, 0.1); border-radius: 0.25rem; padding: 0.125rem 0.25rem; font-weight: 500; white-space: nowrap;'
          },
          `@${props.node.attrs.label || props.node.attrs.id}`
        ];
      },
      renderLabel({ options, node }) {
        // Return just the label without the @ prefix since it's already included in the char
        return `${node.attrs.label ?? node.attrs.id}`;
      },
      suggestion: {
        char: '@',
        allowSpaces: true,
        startOfLine: false, // Allow mentions anywhere, not just at the start of a line
        command: ({ editor, range, props }) => {
          // Delete the selection if the range is not empty
          editor
            .chain()
            .focus()
            .deleteRange(range)
            .setNode('paragraph')
            .insertContent([
              {
                type: 'mention',
                attrs: props,
              },
              {
                type: 'text',
                text: ' ', // Add a space after the mention
              },
            ])
            .run();
        },
        items: ({ query }: { query: string }) => {
          // Always show suggestions even if there are none
          setShowMentionPopover(true);

          // console.log('Mention suggestions in items function:', mentionSuggestions);
          // console.log('Query:', query);

          // Create a local copy to avoid reference issues
          const suggestions = [...mentionSuggestions];

          // If no suggestions are provided, show empty state
          if (!suggestions || suggestions.length === 0) {
            // console.log('No mention suggestions available');
            return [];
          }

          // Always show all suggestions initially when @ is typed
          // This ensures users see options even before they start typing a name
          let filteredItems = suggestions;

          // Only filter if there's a query and it's not just the @ character
          if (query && query.trim() !== '' && query !== '@') {
            // Filter by name containing the query (case insensitive)
            const lowerQuery = query.toLowerCase().replace('@', '').trim();
            // console.log('Filtering with query:', lowerQuery);

            if (lowerQuery) {
              filteredItems = suggestions
                .filter(item =>
                  item.name.toLowerCase().includes(lowerQuery)
                );
              // console.log('Filtered items:', filteredItems);
            }
          }

          // Limit to 10 items for performance
          filteredItems = filteredItems.slice(0, 10);

          // Update the items state for rendering
          // console.log('Setting mention items:', filteredItems);
          setMentionItems(filteredItems);

          // Return the filtered items
          return filteredItems;
        },
        render: () => ({
          onStart: (props: any) => {
            mentionCommandRef.current = props.command;

            // Calculate absolute position for fixed positioning
            if (props.clientRect) {
              const rect = props.clientRect();

              if (rect) {
                // Position the dropdown below the cursor
                setMentionPosition({
                  top: rect.top + rect.height + window.scrollY,
                  left: rect.left + window.scrollX
                });
              }
            }

            // Force show the mention popover
            setShowMentionPopover(true);

            // Force update the mentionItems state with all available suggestions
            // This ensures the popover shows all options initially when typing @
            setMentionItems([...mentionSuggestions]);

            // console.log('onStart: Showing mention popover with items:', mentionSuggestions);
          },
          onUpdate: (props: any) => {
            mentionCommandRef.current = props.command;

            // Update absolute position
            if (props.clientRect) {
              const rect = props.clientRect();

              if (rect) {
                // Position the dropdown below the cursor
                setMentionPosition({
                  top: rect.top + rect.height + window.scrollY,
                  left: rect.left + window.scrollX
                });
              }
            }

            // Make sure the popover stays visible during updates
            setShowMentionPopover(true);

            // console.log('onUpdate: Updating mention popover position');
          },
          onKeyDown: (props: any) => {
            // Handle keyboard navigation
            if (props.event.key === 'ArrowDown') {
              props.event.preventDefault();
              return true; // Let the component handle it
            }

            if (props.event.key === 'ArrowUp') {
              props.event.preventDefault();
              return true; // Let the component handle it
            }

            if (props.event.key === 'Enter') {
              props.event.preventDefault();
              return true; // Let the component handle it
            }

            if (props.event.key === 'Escape') {
              props.event.preventDefault();
              setShowMentionPopover(false);
              return true;
            }

            return false;
          },
          onExit: () => {
            setShowMentionPopover(false);
            mentionCommandRef.current = null;
          },
        }),
      },
    }));
  }

  // Add alignment extension if enabled
  if (enabledFeatures.alignment) {
    extensions.push(TextAlign.configure({
      types: ['heading', 'paragraph'],
      defaultAlignment: 'left',
    }));
  }

  // Add image extension if enabled
  if (enabledFeatures.images) {
    extensions.push(Image.configure({
      allowBase64: true,
      inline: false,
      HTMLAttributes: {
        style: 'max-width: 100%; border-radius: 0.375rem;',
      },
    }));
  }

  return extensions;
};

// Generate editor styles
export const generateEditorStyles = (minHeight: string, maxHeight: string): string => `
  .mention {
    color: #0072F5;
    background-color: rgba(0, 114, 245, 0.1);
    border-radius: 0.25rem;
    padding: 0.125rem 0.25rem;
    font-weight: 500;
    white-space: nowrap;
  }
  
  .ProseMirror {
    outline: none;
    min-height: ${minHeight};
    max-height: ${maxHeight};
    overflow-y: auto;
    padding: 0.75rem;
  }
  
  .ProseMirror p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    float: left;
    color: #adb5bd;
    pointer-events: none;
    height: 0;
  }
  
  .ProseMirror ul {
    padding-left: 1.5rem;
    list-style-type: disc;
  }
  
  .ProseMirror ol {
    padding-left: 1.5rem;
    list-style-type: decimal;
  }
  
  .ProseMirror ul li, .ProseMirror ol li {
    margin-bottom: 0.25rem;
    display: list-item;
  }
  
  .ProseMirror ul[data-type="taskList"] {
    list-style: none;
    padding: 0;
  }
  
  .ProseMirror ul[data-type="taskList"] li {
    display: flex;
    align-items: flex-start;
    margin-bottom: 0.5rem;
  }
  
  .ProseMirror ul[data-type="taskList"] li > label {
    margin-right: 0.5rem;
    user-select: none;
  }
  
  .ProseMirror ul[data-type="taskList"] li > div {
    flex: 1;
  }
  
  .ProseMirror h1 {
    font-size: 1.75rem;
    font-weight: 700;
    margin-top: 1rem;
    margin-bottom: 0.5rem;
  }
  
  .ProseMirror h2 {
    font-size: 1.5rem;
    font-weight: 600;
    margin-top: 0.75rem;
    margin-bottom: 0.5rem;
  }
  
  .ProseMirror h3 {
    font-size: 1.25rem;
    font-weight: 600;
    margin-top: 0.75rem;
    margin-bottom: 0.5rem;
  }
  
  .mention-popover {
    position: absolute;
    z-index: 50;
    background: white;
    border-radius: 0.5rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    overflow: hidden;
    max-height: 200px;
    overflow-y: auto;
    border: 1px solid #e2e8f0;
    min-width: 180px;
  }
  
  .ProseMirror img {
    max-width: 100%;
    height: auto;
    display: block;
    margin: 1rem auto;
    border-radius: 0.375rem;
  }
  
  .ProseMirror .image-resizer {
    display: inline-flex;
    position: relative;
    margin: 1rem auto;
  }
`;

// URL helper function
export const ensureHttpPrefix = (url: string): string => {
  return url.match(/^https?:\/\//) ? url : `https://${url}`;
};
