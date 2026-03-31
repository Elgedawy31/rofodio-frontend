import React, { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Input, Button, Switch, Tooltip } from "@heroui/react";
import { KanbanTemplateColumn } from "@/types/kanbanTemplate.type";

interface TemplateColumnItemProps {
    id: string;
    column: Omit<KanbanTemplateColumn, "_id">;
    index: number;
    onUpdate: (updates: Partial<Omit<KanbanTemplateColumn, "_id">>) => void;
    onDelete: () => void;
    canDelete: boolean;
    isDragOverlay?: boolean;
}

const TemplateColumnItem: React.FC<TemplateColumnItemProps> = ({
    id,
    column,
    index,
    onUpdate,
    onDelete,
    canDelete,
    isDragOverlay = false,
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState(column.title);

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
        isOver,
    } = useSortable({
        id,
        disabled: isDragOverlay,
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1,
        zIndex: isDragging ? 1000 : 1,
    };

    const handleSave = () => {
        if (editValue.trim() && editValue !== column.title) {
            onUpdate({ title: editValue.trim() });
        }
        setIsEditing(false);
    };

    const handleCancel = () => {
        setEditValue(column.title);
        setIsEditing(false);
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") {
            handleSave();
        } else if (e.key === "Escape") {
            handleCancel();
        }
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`group relative bg-white dark:bg-gray-700 border rounded-lg p-4 transition-all duration-200 ${isDragOverlay
                ? "border-blue-300 dark:border-blue-600 bg-white dark:bg-gray-700"
                : isOver
                    ? "border-blue-400 border-2 bg-blue-50 dark:bg-blue-900/20 shadow-lg"
                    : isDragging
                        ? "border-gray-300 dark:border-gray-500 opacity-50"
                        : "border-gray-200 dark:border-gray-600 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600"
                }`}
        >
            {/* Drag Handle */}
            <div
                {...attributes}
                {...listeners}
                className="absolute left-2 top-1/2 transform -translate-y-1/2 cursor-grab active:cursor-grabbing opacity-30 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-gray-400 dark:text-gray-500"
                >
                    <circle cx="9" cy="12" r="1"></circle>
                    <circle cx="9" cy="5" r="1"></circle>
                    <circle cx="9" cy="19" r="1"></circle>
                    <circle cx="15" cy="12" r="1"></circle>
                    <circle cx="15" cy="5" r="1"></circle>
                    <circle cx="15" cy="19" r="1"></circle>
                </svg>
            </div>

            <div className="ml-6 flex items-center justify-between">
                <div className="flex-1 mr-4">
                    {isEditing ? (
                        <div className="flex items-center gap-2">
                            <Input
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onKeyDown={handleKeyPress}
                                onBlur={handleSave}
                                autoFocus
                                size="sm"
                                variant="bordered"
                                className="flex-1"
                                placeholder="Column title"
                            />
                            <Button
                                size="sm"
                                color="success"
                                variant="flat"
                                onPress={handleSave}
                                isIconOnly
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                            </Button>
                            <Button
                                size="sm"
                                color="danger"
                                variant="flat"
                                onPress={handleCancel}
                                isIconOnly
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <line x1="18" y1="6" x2="6" y2="18"></line>
                                    <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                            </Button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                                    {index + 1}.
                                </span>
                                <span
                                    className="text-lg font-medium text-gray-900 dark:text-white cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                                    onClick={() => setIsEditing(true)}
                                >
                                    {column.title}
                                </span>
                                {column.isDefault && (
                                    <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                        Default
                                    </span>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {/* Default Toggle */}
                    <Tooltip content="Mark as default column for completed tasks">
                        <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500 dark:text-gray-400">Default</span>
                            <Switch
                                size="sm"
                                isSelected={column.isDefault}
                                onValueChange={(value) => onUpdate({ isDefault: value })}
                                color="success"
                            />
                        </div>
                    </Tooltip>

                    {/* Edit Button */}
                    {!isEditing && (
                        <Tooltip content="Edit column title">
                            <Button
                                size="sm"
                                variant="light"
                                isIconOnly
                                onPress={() => setIsEditing(true)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                    <path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                </svg>
                            </Button>
                        </Tooltip>
                    )}

                    {/* Delete Button */}
                    {canDelete && !isEditing && (
                        <Tooltip content="Delete column">
                            <Button
                                size="sm"
                                color="danger"
                                variant="light"
                                isIconOnly
                                onPress={onDelete}
                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M3 6h18"></path>
                                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                                </svg>
                            </Button>
                        </Tooltip>
                    )}
                </div>
            </div>

            {/* Order indicator */}
            <div className="absolute top-2 right-2 text-xs text-gray-400 dark:text-gray-500">
                #{column.order}
            </div>
        </div>
    );
};

export default TemplateColumnItem;
