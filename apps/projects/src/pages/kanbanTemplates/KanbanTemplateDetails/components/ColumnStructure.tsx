import React from "react";
import { motion } from "framer-motion";
import { Button, Card, CardBody, CardHeader, Chip } from "@heroui/react";
import {
    DndContext,
    DragOverlay,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragStartEvent,
    DragEndEvent,
    DragOverEvent,
    pointerWithin,
    rectIntersection,
} from "@dnd-kit/core";
import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { KanbanTemplate } from "@/types/kanbanTemplate.type";
import TemplateColumnItem from "../../NewKanbanTemplate/components/TemplateColumnItem";

interface ColumnStructureProps {
    template: KanbanTemplate;
    isEditingColumns: boolean;
    editColumns: Omit<KanbanTemplate["columns"][0], "_id">[];
    activeColumn: Omit<KanbanTemplate["columns"][0], "_id"> | null;
    isUpdating: boolean;
    onEditColumns: () => void;
    onCancelEditColumns: () => void;
    onSaveColumns: () => void;
    onAddColumn: () => void;
    onUpdateColumn: (index: number, updates: Partial<Omit<KanbanTemplate["columns"][0], "_id">>) => void;
    onDeleteColumn: (index: number) => void;
    onDragStart: (event: DragStartEvent) => void;
    onDragOver: (event: DragOverEvent) => void;
    onDragEnd: (event: DragEndEvent) => void;
}

const ColumnStructure: React.FC<ColumnStructureProps> = ({
    template,
    isEditingColumns,
    editColumns,
    activeColumn,
    isUpdating,
    onEditColumns,
    onCancelEditColumns,
    onSaveColumns,
    onAddColumn,
    onUpdateColumn,
    onDeleteColumn,
    onDragStart,
    onDragOver,
    onDragEnd,
}) => {
    // Sensors for drag and drop
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 3,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    return (
        <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
                {/* Header Section with improved organization */}
                <div className="space-y-4">
                    {/* Title and Status Row */}
                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                    Column Structure
                                </h2>
                                <div className="flex items-center gap-2">
                                    <div className="px-2.5 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                                        <span className="text-xs font-medium text-gray-600 dark:text-gray-300">
                                            {template.columns.length} column{template.columns.length !== 1 ? "s" : ""}
                                        </span>
                                    </div>
                                    {isEditingColumns && (
                                        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                                            <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
                                            <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
                                                Editing
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {isEditingColumns
                                    ? "Drag columns to reorder, click to edit properties, or add new columns"
                                    : "Manage your kanban board column structure and default settings"
                                }
                            </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 ml-6">
                            {!isEditingColumns ? (
                                <Button
                                    size="sm"
                                    variant="flat"
                                    color="primary"
                                    onPress={onEditColumns}
                                    className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                                    startContent={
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
                                        >
                                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                            <path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                                        </svg>
                                    }
                                >
                                    Edit Columns
                                </Button>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Button
                                        size="sm"
                                        color="primary"
                                        variant="flat"
                                        onPress={onAddColumn}
                                        className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
                                        startContent={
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
                                            >
                                                <line x1="12" y1="5" x2="12" y2="19"></line>
                                                <line x1="5" y1="12" x2="19" y2="12"></line>
                                            </svg>
                                        }
                                    >
                                        Add Column
                                    </Button>
                                    <div className="w-px h-6 bg-gray-200 dark:bg-gray-600"></div>
                                    <Button
                                        size="sm"
                                        variant="flat"
                                        onPress={onCancelEditColumns}
                                        disabled={isUpdating}
                                        className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        size="sm"
                                        color="primary"
                                        onPress={onSaveColumns}
                                        isLoading={isUpdating}
                                        className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm hover:shadow-md transition-all duration-200 border-0"
                                    >
                                        Save Changes
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Optional: Quick Stats or Additional Info */}
                    {isEditingColumns && (
                        <div className="flex items-center gap-4 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-lg">
                            <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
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
                                >
                                    <circle cx="12" cy="12" r="10" />
                                    <path d="M12 6v6l4 2" />
                                </svg>
                                <span className="text-sm font-medium">Quick Tip:</span>
                            </div>
                            <p className="text-sm text-amber-600 dark:text-amber-400">
                                Drag columns to reorder them, click on any column to edit its properties, or use the "Add Column" button to create new ones.
                            </p>
                        </div>
                    )}
                </div>
            </CardHeader>
            <CardBody>
                {isEditingColumns ? (
                    <DndContext
                        sensors={sensors}
                        collisionDetection={(args) => {
                            const pointerCollisions = pointerWithin(args);
                            if (pointerCollisions.length > 0) {
                                return pointerCollisions;
                            }

                            const intersectionCollisions = rectIntersection(args);
                            if (intersectionCollisions.length > 0) {
                                return intersectionCollisions;
                            }

                            return closestCenter(args);
                        }}
                        onDragStart={onDragStart}
                        onDragOver={onDragOver}
                        onDragEnd={onDragEnd}
                        modifiers={[restrictToVerticalAxis]}
                    >
                        <SortableContext
                            items={editColumns.map((_, index) => index.toString())}
                            strategy={verticalListSortingStrategy}
                        >
                            <div className="space-y-3">
                                {editColumns.map((column, index) => (
                                    <TemplateColumnItem
                                        key={index}
                                        id={index.toString()}
                                        column={column}
                                        index={index}
                                        onUpdate={(updates) => onUpdateColumn(index, updates)}
                                        onDelete={() => onDeleteColumn(index)}
                                        canDelete={editColumns.length > 1}
                                    />
                                ))}
                            </div>
                        </SortableContext>

                        <DragOverlay
                            dropAnimation={{
                                duration: 250,
                                easing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                            }}
                        >
                            {activeColumn ? (
                                <div className="opacity-90 scale-[1.02] shadow-lg ring-1 ring-blue-200 dark:ring-blue-800">
                                    <TemplateColumnItem
                                        id="overlay"
                                        column={activeColumn}
                                        index={-1}
                                        onUpdate={() => { }}
                                        onDelete={() => { }}
                                        canDelete={false}
                                        isDragOverlay
                                    />
                                </div>
                            ) : null}
                        </DragOverlay>
                    </DndContext>
                ) : (
                    <div className="space-y-3">
                        {template.columns
                            .sort((a, b) => a.order - b.order)
                            .map((column, index) => (
                                <motion.div
                                    key={column._id || index}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                                            {index + 1}.
                                        </span>
                                        <span className="text-lg font-medium text-gray-900 dark:text-white">
                                            {column.title}
                                        </span>
                                        {column.isDefault && (
                                            <Chip color="success" variant="flat" size="sm">
                                                Default
                                            </Chip>
                                        )}
                                    </div>
                                    <div className="text-xs text-gray-400 dark:text-gray-500">
                                        #{column.order}
                                    </div>
                                </motion.div>
                            ))}
                    </div>
                )}
            </CardBody>
        </Card>
    );
};

export default ColumnStructure;
