import React, { useRef, useEffect, useMemo } from 'react';
import { Avatar, Button, Tooltip } from "@heroui/react";
import { AtSign } from 'lucide-react';
import { MentionSuggestionsProps, MentionSuggestion } from './types';

// Mention suggestion component
export const MentionSuggestions: React.FC<MentionSuggestionsProps> = ({
    items,
    onSelect,
    selectedIndex = 0,
    isInModal = false
}) => {
    // Debug log to see what items are being passed
    // console.log('MentionSuggestions items:', items);

    const popoverRef = useRef<HTMLDivElement>(null);

    // Handle clicks inside the popover to prevent them from closing the modal
    useEffect(() => {
        if (!isInModal || !popoverRef.current) return;

        const stopPropagation = (e: Event) => {
            e.stopPropagation();
        };

        const popoverElement = popoverRef.current;
        popoverElement.addEventListener('mousedown', stopPropagation, true);
        popoverElement.addEventListener('click', stopPropagation, true);

        return () => {
            popoverElement.removeEventListener('mousedown', stopPropagation, true);
            popoverElement.removeEventListener('click', stopPropagation, true);
        };
    }, [isInModal]);

    // We don't need to calculate position style anymore since we're using transform in the parent
    const positionStyle = useMemo(() => {
        return {
            width: '300px',
            maxHeight: '300px',
            zIndex: 99999,
        };
    }, []);

    return (
        <div
            ref={popoverRef}
            className="mention-popover bg-white dark:bg-gray-800 shadow-xl border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
            style={{
                ...positionStyle,
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)', // Add stronger shadow for better visibility
                border: '1px solid #0072F5', // Add primary border to make it stand out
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
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                // console.log('Mention item clicked:', item);
                                onSelect(item);
                            }}
                            type="button"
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
};

// Mention button component
export const MentionButton: React.FC<{
    editor: any,
    portalContainer?: HTMLElement | null,
    mentionSuggestions?: MentionSuggestion[],
    onClick?: () => void
}> = ({
    editor,
    portalContainer,
    onClick
}) => {
        return (
            <Tooltip content="Mention a team member" portalContainer={portalContainer || undefined}>
                <Button
                    isIconOnly
                    size="sm"
                    variant="light"
                    className="relative hover:bg-primary-100 dark:hover:bg-primary-900/30 text-primary-600 dark:text-primary-400"
                    type="button" // Explicitly set button type to prevent form submission
                    onPress={() => {
                        // Focus the editor first
                        editor.commands.focus();

                        // Insert @ character only once
                        editor.commands.insertContent('@');

                        // Log for debugging
                        // console.log('Mention button clicked, inserted @');
                        // console.log('Available mention suggestions:', mentionSuggestions);

                        // Call the onClick prop if it's provided
                        if (onClick) {
                            onClick();
                        }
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
    };
