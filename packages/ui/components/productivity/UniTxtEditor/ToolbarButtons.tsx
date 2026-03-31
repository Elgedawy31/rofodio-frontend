import React from 'react';
import { Button, Tooltip } from "@heroui/react";
import {
    Bold, Italic, Underline as UnderlineIcon, List, ListOrdered,
    CheckSquare, Heading1, Heading2, Heading3, Link as LinkIcon,
    AlignLeft, AlignCenter, AlignRight,
    Code, Undo, Redo
} from 'lucide-react';

// Default toolbar button styles
export const toolbarButtonClass = (isActive: boolean) =>
    isActive ? 'bg-gray-200 dark:bg-gray-700' : '';

// Toolbar divider component
export const ToolbarDivider: React.FC = () => (
    <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-1" />
);

// Formatting buttons component
export const FormattingButtons: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({
    editor,
    portalContainer
}) => (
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
export const ListButtons: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({
    editor,
    portalContainer
}) => (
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
export const HeadingButtons: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({
    editor,
    portalContainer
}) => (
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

// Alignment buttons component
export const AlignmentButtons: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({
    editor,
    portalContainer
}) => (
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
export const CodeButton: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({
    editor,
    portalContainer
}) => (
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
export const UndoRedoButtons: React.FC<{ editor: any, portalContainer?: HTMLElement | null }> = ({
    editor,
    portalContainer
}) => (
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

// Bubble menu formatting buttons
export const BubbleMenuButtons: React.FC<{
    editor: any,
    enabledFeatures: { formatting?: boolean, links?: boolean },
    portalContainer?: HTMLElement | null
}> = ({ editor, enabledFeatures }) => (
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
