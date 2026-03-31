import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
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
    arrayMove,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";

// UI Components
import { Button, Input, Textarea, Switch, Card, CardBody, CardHeader } from "@heroui/react";
import { showErrorToast } from "@rofodio/ui/show-error-toast";


// Hooks
import { useCreateKanbanTemplate } from "@/lib/actions/kanbanTemplate.actions";
import { CreateKanbanTemplateInput, KanbanTemplateColumn } from "@/types/kanbanTemplate.type";

// Components
import TemplateColumnItem from "./components/TemplateColumnItem";
import TemplatePreview from "./components/TemplatePreview";
import { mainPath } from "@/types/constants";
import Container from "@rofodio/ui/container";

interface FormData {
    title: string;
    description: string;
    isDefault: boolean;
}

const NewKanbanTemplate = () => {
    const navigate = useNavigate();
    const { createKanbanTemplate, isPending } = useCreateKanbanTemplate();

    // Form state
    const [formData, setFormData] = useState<FormData>({
        title: "",
        description: "",
        isDefault: false,
    });

    // Columns state
    const [columns, setColumns] = useState<Omit<KanbanTemplateColumn, "_id">[]>([
        { title: "To Do", order: 1, isDefault: false },
        { title: "In Progress", order: 2, isDefault: false },
        { title: "Done", order: 3, isDefault: true },
    ]);

    // Drag and drop state
    const [activeColumn, setActiveColumn] = useState<Omit<KanbanTemplateColumn, "_id"> | null>(null);

    // Preview state
    const [showPreview, setShowPreview] = useState(false);

    // Form validation
    const [errors, setErrors] = useState<Partial<FormData>>({});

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

    // Handle form input changes
    const handleInputChange = (field: keyof FormData, value: string | boolean) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        // Clear error when user starts typing
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
    };

    // Add new column
    const addColumn = () => {
        const newColumn: Omit<KanbanTemplateColumn, "_id"> = {
            title: `Column ${columns.length + 1}`,
            order: columns.length + 1,
            isDefault: false,
        };
        setColumns((prev) => [...prev, newColumn]);
    };

    // Update column
    const updateColumn = (index: number, updates: Partial<Omit<KanbanTemplateColumn, "_id">>) => {
        setColumns((prev) =>
            prev.map((col, i) => {
                if (i === index) {
                    // If setting as default, unset others
                    if (updates.isDefault) {
                        return { ...col, ...updates };
                    }
                    return { ...col, ...updates };
                }
                // If setting another column as default, unset this one
                if (updates.isDefault && col.isDefault) {
                    return { ...col, isDefault: false };
                }
                return col;
            })
        );
    };

    // Delete column
    const deleteColumn = (index: number) => {
        if (columns.length <= 1) {
            showErrorToast("Template must have at least one column");
            return;
        }

        const columnToDelete = columns[index];
        const newColumns = columns.filter((_, i) => i !== index);

        // If deleted column was default, set first column as default
        if (columnToDelete.isDefault && newColumns.length > 0) {
            newColumns[0].isDefault = true;
        }

        // Reorder remaining columns
        const reorderedColumns = newColumns.map((col, i) => ({
            ...col,
            order: i + 1,
        }));

        setColumns(reorderedColumns);
    };

    // Drag handlers
    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        const activeIndex = parseInt(active.id as string);
        setActiveColumn(columns[activeIndex]);
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;

        if (!over) return;

        const activeIndex = parseInt(active.id as string);
        const overIndex = parseInt(over.id as string);

        if (activeIndex === overIndex) return;

        // Provide visual feedback during drag over
        // This helps users see where the item will be placed
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        setActiveColumn(null);

        if (!over) {
            return;
        }

        const activeId = active.id as string;
        const overId = over.id as string;

        // Validate that both IDs are valid indices
        const activeIndex = parseInt(activeId);
        const overIndex = parseInt(overId);

        if (isNaN(activeIndex) || isNaN(overIndex)) {
            return;
        }

        if (activeIndex === overIndex) {
            return;
        }

        // Ensure indices are within bounds
        if (activeIndex < 0 || activeIndex >= columns.length ||
            overIndex < 0 || overIndex >= columns.length) {
            return;
        }

        setColumns((prev) => {
            // Create a copy of the array
            const newColumns = [...prev];

            // Remove the item from its current position
            const [movedItem] = newColumns.splice(activeIndex, 1);

            // Insert it at the new position
            newColumns.splice(overIndex, 0, movedItem);

            // Update order values to match new positions
            return newColumns.map((col, index) => ({
                ...col,
                order: index + 1,
            }));
        });
    };

    // Form validation
    const validateForm = (): boolean => {
        const newErrors: Partial<FormData> = {};

        if (!formData.title.trim()) {
            newErrors.title = "Template title is required";
        } else if (formData.title.length > 100) {
            newErrors.title = "Title must be less than 100 characters";
        }

        if (formData.description && formData.description.length > 500) {
            newErrors.description = "Description must be less than 500 characters";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form submission
    const handleSubmit = async () => {
        if (!validateForm()) {
            return;
        }

        if (columns.length === 0) {
            showErrorToast("Template must have at least one column");
            return;
        }

        // Ensure at least one column is marked as default
        const hasDefault = columns.some((col) => col.isDefault);
        if (!hasDefault) {
            columns[0].isDefault = true;
        }

        try {
            const templateData: CreateKanbanTemplateInput = {
                title: formData.title.trim(),
                description: formData.description.trim() || undefined,
                columns: columns,
                isDefault: formData.isDefault,
            };

            await createKanbanTemplate(templateData);
            // Template created successfully - navigate to templates list
            navigate(`${mainPath}/kanban/templates`);

        } catch (error) {
            showErrorToast(error);
        }
    };

    return (
        <Container>
            <div className="space-y-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                                Create Kanban Template
                            </h1>
                            <p className="text-gray-600 dark:text-gray-400">
                                Design a reusable kanban board structure for your projects
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button
                                variant="ghost"
                                onPress={() => setShowPreview(!showPreview)}
                                className="text-blue-600 dark:text-blue-400"
                            >
                                {showPreview ? "Hide Preview" : "Show Preview"}
                            </Button>
                            <Button
                                variant="light"
                                onPress={() => navigate(`${mainPath}/kanban/templates`)}
                            >
                                Cancel
                            </Button>
                            <Button
                                color="primary"
                                onPress={handleSubmit}
                                isLoading={isPending}
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                            >
                                Create Template
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 overflow-hidden">
                    {/* Main Form */}
                    <div className="md:col-span-2 space-y-6">
                        {/* Basic Information */}
                        <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                            <CardHeader className="pb-4">
                                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                    Template Information
                                </h2>
                            </CardHeader>
                            <CardBody className="space-y-4">
                                <div>
                                    <Input
                                        label="Template Title"
                                        placeholder="e.g., Software Development, Marketing Campaign"
                                        value={formData.title}
                                        onChange={(e) => handleInputChange("title", e.target.value)}
                                        isInvalid={!!errors.title}
                                        errorMessage={errors.title}
                                        variant="bordered"
                                        className="w-full"
                                    />
                                </div>
                                <div>
                                    <Textarea
                                        label="Description (Optional)"
                                        placeholder="Describe when and how this template should be used..."
                                        value={formData.description}
                                        onChange={(e) => handleInputChange("description", e.target.value)}
                                        isInvalid={!!errors.description}
                                        errorMessage={errors.description}
                                        variant="bordered"
                                        minRows={3}
                                        maxRows={5}
                                    />
                                </div>
                                <div className="flex items-center justify-between p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                    <div>
                                        <h3 className="font-medium text-blue-900 dark:text-blue-100">
                                            Set as Default Template
                                        </h3>
                                        <p className="text-sm text-blue-700 dark:text-blue-300">
                                            This template will be used by default when creating new projects
                                        </p>
                                    </div>
                                    <Switch
                                        isSelected={formData.isDefault}
                                        onValueChange={(value) => handleInputChange("isDefault", value)}
                                        color="primary"
                                    />
                                </div>
                            </CardBody>
                        </Card>

                        {/* Columns Configuration */}
                        <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                            <CardHeader className="pb-4">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                        Column Structure
                                    </h2>
                                    <Button
                                        size="sm"
                                        color="primary"
                                        variant="flat"
                                        onPress={addColumn}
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
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Drag to reorder columns. Mark one as default for completed tasks.
                                </p>
                            </CardHeader>
                            <CardBody>
                                <DndContext
                                    sensors={sensors}
                                    collisionDetection={(args) => {
                                        // First, try pointer within for more accurate detection
                                        const pointerCollisions = pointerWithin(args);
                                        if (pointerCollisions.length > 0) {
                                            return pointerCollisions;
                                        }

                                        // Fall back to rect intersection
                                        const intersectionCollisions = rectIntersection(args);
                                        if (intersectionCollisions.length > 0) {
                                            return intersectionCollisions;
                                        }

                                        // Finally, use closest center as last resort
                                        return closestCenter(args);
                                    }}
                                    onDragStart={handleDragStart}
                                    onDragOver={handleDragOver}
                                    onDragEnd={handleDragEnd}
                                    modifiers={[restrictToVerticalAxis]}
                                >
                                    <SortableContext
                                        items={columns.map((_, index) => index.toString())}
                                        strategy={verticalListSortingStrategy}
                                    >
                                        <div className="space-y-3">
                                            {columns.map((column, index) => (
                                                <TemplateColumnItem
                                                    key={index}
                                                    id={index.toString()}
                                                    column={column}
                                                    index={index}
                                                    onUpdate={(updates) => updateColumn(index, updates)}
                                                    onDelete={() => deleteColumn(index)}
                                                    canDelete={columns.length > 1}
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
                                            <div className="opacity-90 scale-[1.02] shadow-lg ring-1 ring-blue-200 dark:ring-blue-800"></div>
                                        ) : null}
                                    </DragOverlay>
                                </DndContext>

                                {columns.length === 0 && (
                                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                        <p>No columns added yet. Click "Add Column" to get started.</p>
                                    </div>
                                )}
                            </CardBody>
                        </Card>
                    </div>

                    {/* Preview Panel */}
                    <div className="md:col-span-1">
                        <AnimatePresence>
                            {showPreview && (
                                <motion.div
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <TemplatePreview
                                        title={formData.title || "Untitled Template"}
                                        description={formData.description}
                                        columns={columns}
                                        isDefault={formData.isDefault}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </Container >
    );
};

export default NewKanbanTemplate;