import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    Button,
    Card,
    CardBody,
    CardHeader,
    Chip,
    Dropdown,
    DropdownTrigger,
    DropdownMenu,
    DropdownItem,
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    useDisclosure,
    Input,
    Spinner,
    Pagination,
} from "@heroui/react";

// Hooks and Actions
import {
    useKanbanTemplates,
    useDeleteKanbanTemplate,
    useDuplicateTemplate,
    useSetDefaultTemplate,
} from "@/lib/actions/kanbanTemplate.actions";

// UI Components
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

// Types
import { KanbanTemplate } from "@/types/kanbanTemplate.type";
import { mainPath } from "@/types/constants";
import Container from "@rofodio/ui/container";

// Simple success toast function
const showSuccessToast = (message: string) => {
    console.log("Success:", message);
};

const KanbanTemplates = () => {
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedTemplate, setSelectedTemplate] = useState<KanbanTemplate | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(10);

    // API Hooks
    const { data: templatesData, isPending, isError, error } = useKanbanTemplates({
        page: currentPage,
        limit: pageSize,
        search: searchQuery,
    });
    const { deleteKanbanTemplate: deleteTemplate, isPending: isDeleting } = useDeleteKanbanTemplate(selectedTemplate ? selectedTemplate._id : "");
    const { setAsDefault: setTemplateAsDefault } = useSetDefaultTemplate(selectedTemplate ? selectedTemplate._id : "");

    const { duplicateTemplate, isPending: isDuplicating } = useDuplicateTemplate();
    const { setAsDefault, isPending: isSettingDefault } = useSetDefaultTemplate("");

    // Modal controls
    const { isOpen: isDeleteOpen, onOpen: onDeleteOpen, onClose: onDeleteClose } = useDisclosure();
    const { isOpen: isDuplicateOpen, onOpen: onDuplicateOpen, onClose: onDuplicateClose } = useDisclosure();

    const templates = templatesData?.data || [];
    const pagination = templatesData?.pagination;

    // Since we're using server-side pagination, we don't need client-side filtering
    // The search is handled by the API
    const filteredTemplates = templates;

    // Search handler that resets pagination
    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1); // Reset to first page when searching
    };

    // Handlers
    const handleCreateNew = () => {
        navigate(`${mainPath}/kanban/templates/new`);
    };

    const handleViewTemplate = (template: KanbanTemplate) => {
        navigate(`${mainPath}/kanban/templates/${template._id}`);
    };

    const handleDeleteTemplate = (template: KanbanTemplate) => {
        setSelectedTemplate(template);
        onDeleteOpen();
    };

    const handleDuplicateTemplate = (template: KanbanTemplate) => {
        setSelectedTemplate(template);
        onDuplicateOpen();
    };

    const handleSetDefault = async (template: KanbanTemplate) => {
        try {
            setSelectedTemplate(template);

            await setTemplateAsDefault();
            showSuccessToast(`"${template.title}" set as default template`);
        } catch (error) {
            showErrorToast(error);
        }
    };

    const confirmDelete = async () => {
        if (!selectedTemplate) return;

        try {
            await deleteTemplate({});
            showSuccessToast(`Template "${selectedTemplate.title}" deleted successfully`);
            onDeleteClose();
            setSelectedTemplate(null);
        } catch (error) {
            showErrorToast(error);
        }
    };

    const confirmDuplicate = async () => {
        if (!selectedTemplate) return;

        try {
            await duplicateTemplate(selectedTemplate);
            showSuccessToast(`Template "${selectedTemplate.title}" duplicated successfully`);
            onDuplicateClose();
            setSelectedTemplate(null);
        } catch (error) {
            showErrorToast(error);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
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
    if (isError) {
        return (
            <div className="flex flex-col items-center justify-center h-screen gap-4">
                <h2 className="text-xl font-semibold text-red-600">
                    {error?.message || "Failed to load templates"}
                </h2>
                <Button onPress={() => window.location.reload()}>
                    Retry
                </Button>
            </div>
        );
    }

    return (
        <Container>
            <div className="space-y-8">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                Kanban Templates
                            </h1>
                            <p className="text-gray-600 dark:text-gray-400 mt-2">
                                Create and manage your kanban board templates for consistent project workflows
                            </p>
                        </div>
                        <Button
                            color="primary"
                            size="lg"
                            onPress={handleCreateNew}
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                            startContent={
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="20"
                                    height="20"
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
                            Create Template
                        </Button>
                    </div>

                    {/* Search and Stats */}
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 max-w-md">
                            <Input
                                placeholder="Search templates..."
                                value={searchQuery}
                                onChange={(e) => handleSearchChange(e.target.value)}
                                startContent={
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="18"
                                        height="18"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="text-gray-400"
                                    >
                                        <circle cx="11" cy="11" r="8"></circle>
                                        <path d="m21 21-4.35-4.35"></path>
                                    </svg>
                                }
                                variant="bordered"
                                className="bg-white/50 dark:bg-gray-800/50"
                            />
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                            <span>
                                {pagination ? `${pagination.totalDocs} template${pagination.totalDocs !== 1 ? "s" : ""}` : `${templates.length} template${templates.length !== 1 ? "s" : ""}`}
                            </span>
                            <span>•</span>
                            <span>{templates.filter(t => t.isDefault).length} default</span>
                            {pagination && (
                                <>
                                    <span>•</span>
                                    <span>Page {pagination.currentPage} of {pagination.totalPages}</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* Templates Grid */}
                {filteredTemplates.length === 0 ? (
                    <div className="text-center py-16">
                        {searchQuery ? (
                            <div>
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                    No templates found
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400">
                                    Try adjusting your search terms or create a new template
                                </p>
                            </div>
                        ) : (
                            <div>
                                <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="32"
                                        height="32"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        className="text-gray-400"
                                    >
                                        <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
                                        <line x1="16" y1="2" x2="16" y2="6" />
                                        <line x1="8" y1="2" x2="8" y2="6" />
                                        <line x1="3" y1="10" x2="21" y2="10" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                                    No templates yet
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 mb-6">
                                    Create your first kanban template to get started with organized project workflows
                                </p>
                                <Button
                                    color="primary"
                                    onPress={handleCreateNew}
                                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                                >
                                    Create Your First Template
                                </Button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-6">
                        <AnimatePresence>
                            {filteredTemplates.map((template, index) => (
                                <motion.div
                                    key={template._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ delay: index * 0.1 }}
                                >
                                    <Card className="shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 group cursor-pointer">
                                        <CardHeader className="pb-3">
                                            <div className="flex items-start justify-between w-full">
                                                <div className="flex-1" onClick={() => handleViewTemplate(template)}>
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                            {template.title}
                                                        </h3>
                                                        {template.isDefault && (
                                                            <Chip color="success" variant="flat" size="sm">
                                                                Default
                                                            </Chip>
                                                        )}
                                                    </div>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                                                        {template.description || "No description provided"}
                                                    </p>
                                                </div>
                                                <Dropdown>
                                                    <DropdownTrigger>
                                                        <Button
                                                            variant="light"
                                                            isIconOnly
                                                            size="sm"
                                                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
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
                                                            >
                                                                <circle cx="12" cy="12" r="1" />
                                                                <circle cx="12" cy="5" r="1" />
                                                                <circle cx="12" cy="19" r="1" />
                                                            </svg>
                                                        </Button>
                                                    </DropdownTrigger>
                                                    <DropdownMenu aria-label="Template actions">
                                                        <DropdownItem
                                                            key="view"
                                                            onPress={() => handleViewTemplate(template)}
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
                                                                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                                                                    <circle cx="12" cy="12" r="3" />
                                                                </svg>
                                                            }
                                                        >
                                                            View Details
                                                        </DropdownItem>
                                                        {!template.isDefault ? (
                                                            <DropdownItem
                                                                key="set-default"
                                                                onPress={() => handleSetDefault(template)}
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
                                                                        <polygon points="12 2 15.09 8.26 22 9 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9 8.91 8.26 12 2" />
                                                                    </svg>
                                                                }
                                                            >
                                                                Set as Default
                                                            </DropdownItem>
                                                        ) : null}
                                                        <DropdownItem
                                                            key="duplicate"
                                                            onPress={() => handleDuplicateTemplate(template)}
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
                                                                    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                                                                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                                                                </svg>
                                                            }
                                                        >
                                                            Duplicate
                                                        </DropdownItem>
                                                        <DropdownItem
                                                            key="delete"
                                                            onPress={() => handleDeleteTemplate(template)}
                                                            className="text-danger"
                                                            color="danger"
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
                                                                    <path d="M3 6h18" />
                                                                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                                                    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                                                                </svg>
                                                            }
                                                        >
                                                            Delete
                                                        </DropdownItem>
                                                    </DropdownMenu>
                                                </Dropdown>
                                            </div>
                                        </CardHeader>
                                        <CardBody className="pt-0" onClick={() => handleViewTemplate(template)}>
                                            <div className="space-y-4">
                                                {/* Columns Preview */}
                                                <div>
                                                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                        Columns ({template.columns.length})
                                                    </h4>
                                                    <div className="flex flex-wrap gap-1">
                                                        {template.columns.slice(0, 3).map((column, idx) => (
                                                            <span
                                                                key={idx}
                                                                className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded-md text-gray-600 dark:text-gray-300"
                                                            >
                                                                {column.title}
                                                            </span>
                                                        ))}
                                                        {template.columns.length > 3 && (
                                                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-xs rounded-md text-gray-500 dark:text-gray-400">
                                                                +{template.columns.length - 3} more
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Metadata */}
                                                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                                                    <span>Created {formatDate(template.createdAt)}</span>
                                                    <span>Updated {formatDate(template.updatedAt)}</span>
                                                </div>
                                            </div>
                                        </CardBody>
                                    </Card>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                )}

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                    <div className="flex justify-center mt-8">
                        <Pagination
                            total={pagination.totalPages}
                            page={pagination.currentPage}
                            onChange={(page) => setCurrentPage(page)}
                            showControls
                            showShadow
                            color="primary"
                            className="gap-2"
                        />
                    </div>
                )}

                {/* Delete Confirmation Modal */}
                <Modal isOpen={isDeleteOpen} onClose={onDeleteClose} size="md">
                    <ModalContent>
                        <ModalHeader className="flex flex-col gap-1">
                            Delete Template
                        </ModalHeader>
                        <ModalBody>
                            {selectedTemplate && (
                                <p>
                                    Are you sure you want to delete "{selectedTemplate.title}"? This action cannot be undone.
                                </p>
                            )}
                        </ModalBody>
                        <ModalFooter>
                            <Button variant="light" onPress={onDeleteClose}>
                                Cancel
                            </Button>
                            <Button
                                color="danger"
                                onPress={confirmDelete}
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
                            {selectedTemplate && (
                                <p>
                                    Create a copy of "{selectedTemplate.title}"? The duplicated template will be named "{selectedTemplate.title} (Copy)".
                                </p>
                            )}
                        </ModalBody>
                        <ModalFooter>
                            <Button variant="light" onPress={onDuplicateClose}>
                                Cancel
                            </Button>
                            <Button
                                color="primary"
                                onPress={confirmDuplicate}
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

export default KanbanTemplates;
