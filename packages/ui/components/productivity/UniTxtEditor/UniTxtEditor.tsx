import React, { useState, useEffect, useCallback, useMemo, memo, useRef } from 'react';
import { useEditor, EditorContent, BubbleMenu } from '@tiptap/react';
import { Card, CardBody } from "@heroui/react";

// Import types and utilities
import { UniTxtEditorProps, defaultFeatures, MentionSuggestion } from './types';
import { createEditorExtensions, generateEditorStyles, ensureHttpPrefix } from './utils';
// Import UI components
import {
    FormattingButtons,
    ListButtons,
    HeadingButtons,
    LinkPopover,
    AlignmentButtons,
    CodeButton,
    UndoRedoButtons,
    BubbleMenuButtons,
    MentionSuggestions,
    MentionButton,
    EmojiButton,
    ImagePopover,
} from '.';

const UniTxtEditor: React.FC<UniTxtEditorProps> = ({
    content = '',
    onChange,
    placeholder = 'Write something...',
    className = '',
    readOnly = false,
    minHeight = '150px',
    maxHeight = '500px',
    label,
    errorMessage,
    isInvalid = false,
    isRequired = false,
    helperText,
    mentionSuggestions = [],
    features = defaultFeatures,
    portalContainer: externalPortalContainer,
}) => {
    // Merge default features with provided features
    const enabledFeatures = { ...defaultFeatures, ...features };

    // State for link handling
    const [linkUrl, setLinkUrl] = useState('');
    const [isLinkPopoverOpen, setIsLinkPopoverOpen] = useState(false);
    const [selectedText, setSelectedText] = useState('');

    // State for image handling
    const [isImagePopoverOpen, setIsImagePopoverOpen] = useState(false);

    // State for mention handling
    const [mentionItems, setMentionItems] = useState<MentionSuggestion[]>([]);
    const [showMentionPopover, setShowMentionPopover] = useState(false);
    const [mentionPosition, setMentionPosition] = useState({ top: 0, left: 0 });
    const mentionCommandRef = useRef<any>(null);
    const editorRef = useRef<HTMLDivElement>(null);
    const portalContainer = useRef<HTMLDivElement>(null);

    // State to track if we're in a modal
    const [isInModal, setIsInModal] = useState(false);

    // Detect if we're in a modal by checking for modal-specific classes in parent elements
    useEffect(() => {
        if (!portalContainer.current) return;

        // Check if any parent element has modal-related classes or attributes
        let element = portalContainer.current.parentElement;
        while (element) {
            // Check for common modal class names or data attributes
            if (
                element.classList.contains('modal') ||
                element.classList.contains('dialog') ||
                element.hasAttribute('role') && element.getAttribute('role') === 'dialog' ||
                element.hasAttribute('aria-modal') ||
                // NextUI specific modal classes
                element.classList.contains('nextui-modal') ||
                element.classList.contains('nextui-modal-content')
            ) {
                setIsInModal(true);
                break;
            }
            element = element.parentElement;
        }
    }, []);

    // Get the effective portal container
    const effectivePortalContainer = useMemo(() => {
        // If we're in a modal, use the editor's container as the portal container
        // This keeps popovers inside the modal
        if (isInModal) {
            return portalContainer.current;
        }

        // Otherwise, use the provided container or document.body
        return externalPortalContainer || document.body;
    }, [isInModal, externalPortalContainer]);

    // Prevent clicks inside the editor from closing the modal
    useEffect(() => {
        if (!isInModal || !portalContainer.current) return;

        const stopPropagation = (e: Event) => {
            e.stopPropagation();
        };

        const editorElement = portalContainer.current;
        editorElement.addEventListener('mousedown', stopPropagation);
        editorElement.addEventListener('click', stopPropagation);

        return () => {
            editorElement.removeEventListener('mousedown', stopPropagation);
            editorElement.removeEventListener('click', stopPropagation);
        };
    }, [isInModal]);

    // Log mentionSuggestions for debugging and initialize mentionItems
    useEffect(() => {
        // console.log('UniTxtEditor mentionSuggestions:', mentionSuggestions);

        // Directly set the mentionItems state with all available suggestions
        // This ensures the popover shows all options initially
        if (mentionSuggestions && mentionSuggestions.length > 0) {
            // console.log('Setting initial mentionItems:', mentionSuggestions);
            setMentionItems([...mentionSuggestions]);
        }
    }, [mentionSuggestions]);


    // Configure editor extensions
    const getExtensions = useMemo(() => {
        // console.log('Creating extensions with mentionSuggestions:', JSON.stringify(mentionSuggestions,null,2));
        return createEditorExtensions(
            enabledFeatures,
            placeholder,
            mentionSuggestions,
            setMentionItems,
            mentionCommandRef,
            editorRef,
            setMentionPosition,
            setShowMentionPopover
        );
    }, [enabledFeatures, placeholder, mentionSuggestions]);

    // Initialize editor
    const editorConfig = useMemo(() => ({
        extensions: getExtensions,
        content,
        editable: !readOnly,
        onUpdate: ({ editor }: any) => {
            onChange?.(editor.getHTML());
        },
    }), [getExtensions, content, readOnly, onChange]);

    const editor = useEditor(editorConfig);

    // State for keyboard navigation in mention suggestions
    const [selectedMentionIndex, setSelectedMentionIndex] = useState(0);

    // Reset selected index when mention items change
    useEffect(() => {
        setSelectedMentionIndex(0);
    }, [mentionItems]);

    // Handle keyboard events for mention suggestions
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!showMentionPopover || mentionSuggestions.length === 0) return;

            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    setSelectedMentionIndex(prev =>
                        prev < mentionSuggestions.length - 1 ? prev + 1 : prev
                    );
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    setSelectedMentionIndex(prev => prev > 0 ? prev - 1 : 0);
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (mentionSuggestions[selectedMentionIndex]) {
                        // Insert the selected mention
                        insertMention(mentionSuggestions[selectedMentionIndex]);
                    }
                    break;
                case 'Escape':
                    e.preventDefault();
                    setShowMentionPopover(false);
                    break;
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [showMentionPopover, mentionSuggestions, selectedMentionIndex]);

    // Function to insert a mention
    const insertMention = useCallback((item: MentionSuggestion) => {
        if (!editor) return;

        // console.log('Inserting mention for:', item);

        try {
            // Focus the editor first to ensure we have the correct selection
            editor.commands.focus();

            // Get the current selection
            const { state } = editor;
            const { selection } = state;
            const { from } = selection;

            // Check if there's an @ character at the current position - 1
            const textBefore = editor.state.doc.textBetween(Math.max(0, from - 1), from);
            // console.log('Text before cursor:', textBefore);

            // If there's an @ character, delete it
            if (textBefore === '@') {
                // Delete the @ character
                editor.commands.deleteRange({ from: from - 1, to: from });
            }

            // Insert the mention with proper styling (using only inline styles)
            editor.commands.insertContent(`<span style="color: #0072F5; background-color: rgba(0, 114, 245, 0.1); border-radius: 0.25rem; padding: 0.125rem 0.25rem; font-weight: 500; white-space: nowrap;">@${item.name}</span>&nbsp;`);

            // Close the popover
            setShowMentionPopover(false);

            // Focus the editor again to ensure the cursor is in the right place
            editor.commands.focus();
        } catch (error) {
            console.error('Error inserting mention:', error);
        }
    }, [editor]);

    // Add custom styles
    useEffect(() => {
        let styleElement: HTMLStyleElement | null = null;
        if (typeof document !== 'undefined') {
            styleElement = document.createElement('style');
            styleElement.innerHTML = generateEditorStyles(minHeight, maxHeight);
            document.head.appendChild(styleElement);

            return () => {
                if (styleElement) {
                    document.head.removeChild(styleElement);
                }
            };
        }
    }, [minHeight, maxHeight]);

    // Handle link insertion
    const setLink = useCallback(() => {
        if (!editor) return;

        if (linkUrl === '') {
            editor.chain().focus().extendMarkRange('link').unsetLink().run();
            return;
        }

        // Check if the link has http:// or https:// prefix
        const url = ensureHttpPrefix(linkUrl);

        editor
            .chain()
            .focus()
            .extendMarkRange('link')
            .setLink({ href: url })
            .run();

        setLinkUrl('');
        setIsLinkPopoverOpen(false);
    }, [editor, linkUrl]);

    // Handle link popover open
    const handleLinkButtonClick = useCallback(() => {
        if (!editor) return;

        const { from, to } = editor.state.selection;
        const text = editor.state.doc.textBetween(from, to);
        setSelectedText(text);

        // Check if there's already a link
        const linkMark = editor.getAttributes('link');
        if (linkMark.href) {
            setLinkUrl(linkMark.href);
        } else {
            setLinkUrl('');
        }

        setIsLinkPopoverOpen(true);
    }, [editor]);

    // Handle link removal
    const handleRemoveLink = useCallback(() => {
        if (!editor) return;
        editor.chain().focus().unsetLink().run();
        setIsLinkPopoverOpen(false);
    }, [editor]);

    // Add event listener to detect @ character typing
    useEffect(() => {
        if (!editor) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === '@') {
                // console.log('@ key pressed');

                // Position the popover near the cursor
                const { view } = editor;
                const { state } = view;
                const { selection } = state;
                const { $from } = selection;

                // Get the coordinates of the cursor
                const coords = view.coordsAtPos($from.pos);

                // Set the position of the popover - position it right next to the @ character
                setMentionPosition({
                    top: coords.top,
                    left: coords.left
                });

                // Show the mention popover after a short delay to ensure the @ character is inserted
                setTimeout(() => {
                    setShowMentionPopover(true);
                    // console.log('Showing mention popover at', coords);
                }, 10);
            }
        };

        // Add event listener to the editor DOM element
        const editorElement = editorRef.current;

        // Create a separate handler for input events to properly clean up
        const handleInput = (e: Event) => {
            const target = e.target as HTMLElement;
            const text = target.textContent || '';

            // Check if the last character is @
            if (text.endsWith('@')) {
                // console.log('@ character detected in input');

                // Get cursor position
                if (editor && editor.view) {
                    const { view } = editor;
                    const { state } = view;
                    const { selection } = state;
                    const { $from } = selection;

                    // Get the coordinates of the cursor
                    const coords = view.coordsAtPos($from.pos);

                    // Set the position of the popover - position it right next to the @ character
                    setMentionPosition({
                        top: coords.top,
                        left: coords.left
                    });

                    // Show the mention popover after a short delay to ensure the @ character is inserted
                    setTimeout(() => {
                        setShowMentionPopover(true);
                        // console.log('Showing mention popover at', coords);
                    }, 10);
                }
            }
        };

        // Add event listeners
        if (editorElement) {
            editorElement.addEventListener('keydown', handleKeyDown);
            editorElement.addEventListener('input', handleInput);
        }

        return () => {
            // Remove event listeners when component unmounts
            if (editorElement) {
                editorElement.removeEventListener('keydown', handleKeyDown);
                editorElement.removeEventListener('input', handleInput);
            }
        };
    }, [editor, mentionSuggestions]);

    useEffect(() => {
        if (!enabledFeatures.mentions) {
            setShowMentionPopover(false);
        }
    }, [enabledFeatures])
    // Sync external content changes with the editor
    useEffect(() => {
        if (editor && content !== editor.getHTML()) {
            editor.commands.setContent(content)
        }
    }, [content, editor])

    if (!editor) {
        return null;
    }

    return (
        <div className={`w-full ${className}`} ref={portalContainer}>
            {label && (
                <div className="flex justify-between mb-1.5">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {label}
                        {isRequired && <span className="text-danger ml-1">*</span>}
                    </label>
                </div>
            )}
            <Card
                className={`w-full border ${isInvalid ? 'border-danger' : 'border-gray-200 dark:border-gray-700'}`}
                shadow="none"
            >
                {!readOnly && (
                    <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                        {enabledFeatures.formatting && <FormattingButtons editor={editor} portalContainer={effectivePortalContainer} />}
                        {enabledFeatures.lists && <ListButtons editor={editor} portalContainer={effectivePortalContainer} />}
                        {enabledFeatures.headings && <HeadingButtons editor={editor} portalContainer={effectivePortalContainer} />}

                        {enabledFeatures.links && (
                            <LinkPopover
                                isOpen={isLinkPopoverOpen}
                                onOpenChange={(isOpen) => {
                                    if (isOpen) {
                                        handleLinkButtonClick();
                                    }
                                    setIsLinkPopoverOpen(isOpen);
                                }}
                                url={linkUrl}
                                setUrl={setLinkUrl}
                                selectedText={selectedText}
                                isActive={editor.isActive('link')}
                                onRemove={handleRemoveLink}
                                onCancel={() => setIsLinkPopoverOpen(false)}
                                onSave={setLink}
                                portalContainer={effectivePortalContainer}
                            />
                        )}

                        {enabledFeatures.mentions && mentionSuggestions.length > 0 && (
                            <MentionButton
                                editor={editor}
                                portalContainer={effectivePortalContainer}
                                mentionSuggestions={mentionSuggestions}
                                onClick={() => {
                                    // Get the current cursor position
                                    if (editor && editor.view) {
                                        const { view } = editor;
                                        const { state } = view;
                                        const { selection } = state;
                                        const { $from } = selection;

                                        // Get the coordinates of the cursor
                                        const coords = view.coordsAtPos($from.pos);

                                        // Set the position of the popover
                                        setMentionPosition({
                                            top: coords.top,
                                            left: coords.left
                                        });

                                        // Show the mention popover
                                        setShowMentionPopover(true);
                                    }
                                }}
                            />
                        )}

                        {enabledFeatures.alignment && <AlignmentButtons editor={editor} portalContainer={effectivePortalContainer} />}
                        {enabledFeatures.code && <CodeButton editor={editor} portalContainer={effectivePortalContainer} />}
                        {enabledFeatures.emojis && <EmojiButton editor={editor} portalContainer={effectivePortalContainer} />}
                        {enabledFeatures.images && (
                            <div className="inline-flex">
                                <ImagePopover
                                    isOpen={isImagePopoverOpen}
                                    onOpenChange={setIsImagePopoverOpen}
                                    onInsertImage={(src, alt) => {
                                        if (editor) {
                                            editor.chain().focus().setImage({ src, alt: alt || '' }).run();
                                        }
                                    }}
                                    onCancel={() => setIsImagePopoverOpen(false)}
                                    portalContainer={effectivePortalContainer}
                                />
                            </div>
                        )}

                        <UndoRedoButtons editor={editor} portalContainer={effectivePortalContainer} />
                    </div>
                )}

                <CardBody className={`p-0 ${readOnly ? 'bg-gray-50 dark:bg-gray-800/50' : ''} relative`}>
                    <div ref={editorRef} className="w-full h-full">
                        <BubbleMenu
                            editor={editor}
                            tippyOptions={{ duration: 150 }}
                            className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-1 flex gap-1"
                        >
                            <BubbleMenuButtons
                                editor={editor}
                                enabledFeatures={{
                                    formatting: enabledFeatures.formatting,
                                    links: enabledFeatures.links
                                }}
                                portalContainer={effectivePortalContainer}
                            />
                        </BubbleMenu>

                        <EditorContent editor={editor} className="w-full" />
                    </div>
                </CardBody>
            </Card>
            {(helperText || errorMessage) && (
                <div className={`text-xs mt-1 ${isInvalid ? 'text-danger' : 'text-gray-500 dark:text-gray-400'}`}>
                    {isInvalid ? errorMessage : helperText}
                </div>
            )}
            {/* Mention suggestions popover */}
            {showMentionPopover && (
                isInModal ? (
                    // When in a modal, render directly inside the modal
                    (<div
                        className="mention-popover-container"
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: 0,
                            overflow: 'visible',
                            zIndex: 99999
                        }}
                    >
                        <div
                            style={{
                                position: 'absolute',
                                top: mentionPosition.top - (portalContainer.current?.getBoundingClientRect().top || 0) + window.scrollY,
                                left: mentionPosition.left - (portalContainer.current?.getBoundingClientRect().left || 0) + window.scrollX,
                            }}
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                            }}
                        >
                            <MentionSuggestions
                                items={mentionSuggestions}
                                position={{ top: 0, left: 0 }}
                                onSelect={insertMention}
                                selectedIndex={selectedMentionIndex}
                                isInModal={isInModal}
                                containerRef={portalContainer.current}
                            />
                        </div>
                    </div>)
                ) : (
                    // When not in a modal, use fixed positioning
                    (<div
                        className="mention-popover-container"
                        style={{
                            position: 'fixed',
                            top: mentionPosition.top,
                            left: mentionPosition.left,
                            zIndex: 99999
                        }}
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                        }}
                        onMouseDown={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                        }}
                    >
                        <MentionSuggestions
                            items={mentionSuggestions}
                            position={{ top: 0, left: 0 }}
                            onSelect={insertMention}
                            selectedIndex={selectedMentionIndex}
                            isInModal={isInModal}
                            containerRef={portalContainer.current}
                        />
                    </div>)
                )
            )}
        </div>
    );
};

// Use memo to prevent unnecessary re-renders
export default memo(UniTxtEditor);