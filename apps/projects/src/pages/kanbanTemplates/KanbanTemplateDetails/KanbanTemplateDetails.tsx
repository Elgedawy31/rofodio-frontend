import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    Button,
    Card,
    CardBody,
    CardHeader,
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    useDisclosure,
    Textarea,
} from "@heroui/react";
import {
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragStartEvent,
    DragEndEvent,
    DragOverEvent,
} from "@dnd-kit/core";
import {
    sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";

// Hooks and Actions
import {
    useKanbanTemplateDetails,
    useUpdateKanbanTemplate,
    useDeleteKanbanTemplate,
    useDuplicateTemplate,
    useSetDefaultTemplate,
} from "@/lib/actions/kanbanTemplate.actions";

// UI Components
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

// Types
import { KanbanTemplate, UpdateKanbanTemplateInput } from "@/types/kanbanTemplate.type";

// Components
import TemplatePreview from "../NewKanbanTemplate/components/TemplatePreview";
import TemplateHeader from "./components/TemplateHeader";
import ColumnStructure from "./components/ColumnStructure";
import { mainPath } from "@/types/constants";
import showToast from "@rofodio/utils/show-toast";
import Container from "@rofodio/ui/container";
//

const KanbanTemplateDetails = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    // State
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({
        title: "",
        description: "",
    });
    const [isEditingColumns, setIsEditingColumns] = useState(false);
    const [editColumns, setEditColumns] = useState<Omit<KanbanTemplate["columns"][0], "_id">[]>([]);
    const [activeColumn, setActiveColumn] = useState<Omit<KanbanTemplate["columns"][0], "_id"> | null>(null);

    // API Hooks
    const { data: template, isPending, isError, error } = useKanbanTemplateDetails(id || "");
    const { updateKanbanTemplate, isPending: isUpdating } = useUpdateKanbanTemplate(id || "");
    const { deleteKanbanTemplate, isPending: isDeleting } = useDeleteKanbanTemplate(id || "");
    const { duplicateTemplate, isPending: isDuplicating } = useDuplicateTemplate();
    const { setAsDefault, isPending: isSettingDefault } = useSetDefaultTemplate(id || "");

    // Modal controls
    const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
    const { isOpen: isDuplicateOpen, onOpen: onDuplicateOpen, onClose: onDuplicateClose } = useDisclosure();

    // Initialize edit form when template loads
    React.useEffect(() => {
        if (template) {
            setEditForm({
                title: template.title,
                description: template.description || "",
            });
            setEditColumns(template.columns.map(({ _id, ...column }) => column));
        }
    }, [template]);

    // Handlers
    const handleEdit = () => {
        setIsEditing(true);
    };

    const handleCancelEdit = () => {
        if (template) {
            setEditForm({
                title: template.title,
                description: template.description || "",
            });
        }
        setIsEditing(false);
    };

    const handleSaveEdit = async () => {
        if (!template) return;

        try {
            const updates: UpdateKanbanTemplateInput = {
                title: editForm.title.trim(),
                description: editForm.description.trim() || undefined,
            };

            await updateKanbanTemplate(updates);
            setIsEditing(false);
            showToast("Template updated successfully");
        } catch (error) {
            showErrorToast(error);
        }
    };

    const handleDelete = async () => {
        try {
            await deleteKanbanTemplate({});
            showToast("Template deleted successfully");
            navigate(`${mainPath}/kanban/templates`);
        } catch (error) {
            showErrorToast(error);
        }
    };

    const handleDuplicate = async () => {
        if (!template) return;

        try {
            await duplicateTemplate(template);
            showToast("Template duplicated successfully");
            onDuplicateClose();
        } catch (error) {
            showErrorToast(error);
        }
    };

    const handleSetDefault = async () => {
        try {
            await setAsDefault();
            showToast("Template set as default successfully");
        } catch (error) {
            showErrorToast(error);
        }
    };

    const handleEditFormChange = (field: string, value: string) => {
        setEditForm((prev) => ({ ...prev, [field]: value }));
    };

    // Column editing handlers
    const handleEditColumns = () => {
        setIsEditingColumns(true);
    };

    const handleCancelEditColumns = () => {
        if (template) {
            setEditColumns(template.columns.map(({ _id, ...column }) => column));
        }
        setIsEditingColumns(false);
    };

    const handleSaveColumns = async () => {
        if (!template) return;

        try {
            const updates: UpdateKanbanTemplateInput = {
                columns: editColumns,
            };

            await updateKanbanTemplate(updates);
            setIsEditingColumns(false);
            showToast("Columns updated successfully");
        } catch (error) {
            showErrorToast(error);
        }
    };

    const addColumn = () => {
        const newColumn = {
            title: `Column ${editColumns.length + 1}`,
            order: editColumns.length + 1,
            isDefault: false,
        };
        setEditColumns((prev) => [...prev, newColumn]);
    };

    const updateColumn = (index: number, updates: Partial<Omit<KanbanTemplate["columns"][0], "_id">>) => {
        setEditColumns((prev) =>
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

    const deleteColumn = (index: number) => {
        if (editColumns.length <= 1) {
            showToast("Template must have at least one column");
            return;
        }

        const columnToDelete = editColumns[index];
        const newColumns = editColumns.filter((_, i) => i !== index);

        // If deleted column was default, set first column as default
        if (columnToDelete.isDefault && newColumns.length > 0) {
            newColumns[0].isDefault = true;
        }

        // Reorder remaining columns
        const reorderedColumns = newColumns.map((col, i) => ({
            ...col,
            order: i + 1,
        }));

        setEditColumns(reorderedColumns);
    };

    // Drag handlers for columns
    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        const activeIndex = parseInt(active.id as string);
        setActiveColumn(editColumns[activeIndex]);
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { active, over } = event;

        if (!over) return;

        const activeIndex = parseInt(active.id as string);
        const overIndex = parseInt(over.id as string);

        if (activeIndex === overIndex) return;
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        setActiveColumn(null);

        if (!over) {
            return;
        }

        const activeId = active.id as string;
        const overId = over.id as string;

        const activeIndex = parseInt(activeId);
        const overIndex = parseInt(overId);

        if (isNaN(activeIndex) || isNaN(overIndex)) {
            return;
        }

        if (activeIndex === overIndex) {
            return;
        }

        if (activeIndex < 0 || activeIndex >= editColumns.length ||
            overIndex < 0 || overIndex >= editColumns.length) {
            return;
        }

        setEditColumns((prev) => {
            const newColumns = [...prev];
            const [movedItem] = newColumns.splice(activeIndex, 1);
            newColumns.splice(overIndex, 0, movedItem);

            return newColumns.map((col, index) => ({
                ...col,
                order: index + 1,
            }));
        });
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    // Loading state
    if (isPending) {
        return (
            <div className="flex items-center justify-center h-screen">
                <LoadingSpinner />
            </div>
        );
    }

    // Error state
    if (isError || !template) {
        return (
            <div className="flex flex-col items-center justify-center h-screen gap-4">
                <h2 className="text-xl font-semibold text-red-600">
                    {error?.message || "Template not found"}
                </h2>
                <Button onPress={() => navigate(`${mainPath}/kanban/templates`)}>
                    Back to Templates
                </Button>
            </div>
        );
    }

    return (
        <Container>
            <div className="space-y-8">
                {/* Header */}
                <TemplateHeader
                    template={template}
                    isEditing={isEditing}
                    editForm={editForm}
                    isUpdating={isUpdating}
                    onEdit={handleEdit}
                    onCancelEdit={handleCancelEdit}
                    onSaveEdit={handleSaveEdit}
                    onSetDefault={handleSetDefault}
                    onDuplicate={onDuplicateOpen}
                    onDelete={onDeleteOpen}
                    onEditFormChange={handleEditFormChange}
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 overflow-hidden">
                    {/* Main Content */}
                    <div className="md:col-span-2 space-y-6">
                        {/* Template Information */}
                        <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
                            <CardHeader className="pb-4">
                                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                    Template Information
                                </h2>
                            </CardHeader>
                            <CardBody className="space-y-4">
                                {isEditing ? (
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Description
                                            </label>
                                            <Textarea
                                                value={editForm.description}
                                                onChange={(e) =>
                                                    setEditForm((prev) => ({ ...prev, description: e.target.value }))
                                                }
                                                placeholder="Describe when and how this template should be used..."
                                                variant="bordered"
                                                minRows={3}
                                                maxRows={5}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                                                Description
                                            </h3>
                                            <p className="text-gray-900 dark:text-white">
                                                {template.description || "No description provided"}
                                            </p>
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                                                Columns
                                            </h3>
                                            <p className="text-gray-900 dark:text-white">
                                                {template.columns.length} column{template.columns.length !== 1 ? "s" : ""}
                                            </p>
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                                                Created
                                            </h3>
                                            <p className="text-gray-900 dark:text-white">
                                                {formatDate(template.createdAt)}
                                            </p>
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                                                Last Updated
                                            </h3>
                                            <p className="text-gray-900 dark:text-white">
                                                {formatDate(template.updatedAt)}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </CardBody>
                        </Card>

                        {/* Column Structure */}
                        <ColumnStructure
                            template={template}
                            isEditingColumns={isEditingColumns}
                            editColumns={editColumns}
                            activeColumn={activeColumn}
                            isUpdating={isUpdating}
                            onEditColumns={handleEditColumns}
                            onCancelEditColumns={handleCancelEditColumns}
                            onSaveColumns={handleSaveColumns}
                            onAddColumn={addColumn}
                            onUpdateColumn={updateColumn}
                            onDeleteColumn={deleteColumn}
                            onDragStart={handleDragStart}
                            onDragOver={handleDragOver}
                            onDragEnd={handleDragEnd}
                        />
                    </div>

                    {/* Preview Panel */}
                    <div className="md:col-span-1">
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3 }}
                        >
                            <TemplatePreview
                                title={template.title}
                                description={template.description}
                                columns={isEditingColumns ? editColumns : template.columns.map(({ _id, ...column }) => column)}
                                isDefault={template.isDefault}
                            />
                        </motion.div>
                    </div>
                </div>

                {/* Delete Confirmation Modal */}
                <Modal isOpen={isDeleteOpen} onClose={onDeleteClose} size="md">
                    <ModalContent>
                        <ModalHeader className="flex flex-col gap-1">
                            Delete Template
                        </ModalHeader>
                        <ModalBody>
                            <p>
                                Are you sure you want to delete "{template.title}"? This action cannot be undone.
                            </p>
                        </ModalBody>
                        <ModalFooter>
                            <Button variant="light" onPress={onDeleteClose}>
                                Cancel
                            </Button>
                            <Button
                                color="danger"
                                onPress={handleDelete}
                                isLoading={isDeleting}
                            >
                                Delete
                            </Button>
                        </ModalFooter>
                    </ModalContent>
                </Modal>

                {/* Duplicate Confirmation Modal */}
                <Modal isOpen={isDuplicateOpen} onClose={onDuplicateClose} size="md">
                    <ModalContent>
                        <ModalHeader className="flex flex-col gap-1">
                            Duplicate Template
                        </ModalHeader>
                        <ModalBody>
                            <p>
                                Create a copy of "{template.title}"? The duplicated template will be named "{template.title} (Copy)".
                            </p>
                        </ModalBody>
                        <ModalFooter>
                            <Button variant="light" onPress={onDuplicateClose}>
                                Cancel
                            </Button>
                            <Button
                                color="primary"
                                onPress={handleDuplicate}
                                isLoading={isDuplicating}
                            >
                                Duplicate
                            </Button>
                        </ModalFooter>
                    </ModalContent>
                </Modal>
            </div>
        </Container>
    );
};

export default KanbanTemplateDetails;
