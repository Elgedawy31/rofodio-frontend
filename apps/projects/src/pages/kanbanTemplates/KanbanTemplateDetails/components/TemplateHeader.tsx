import React from "react";
import { useNavigate } from "react-router-dom";
import {
    Button,
    Chip,
    Dropdown,
    DropdownTrigger,
    DropdownMenu,
    DropdownItem,
    Input,
} from "@heroui/react";
import { KanbanTemplate } from "@/types/kanbanTemplate.type";
import { mainPath } from "@/types/constants";

interface TemplateHeaderProps {
    template: KanbanTemplate;
    isEditing: boolean;
    editForm: {
        title: string;
        description: string;
    };
    isUpdating: boolean;
    onEdit: () => void;
    onCancelEdit: () => void;
    onSaveEdit: () => void;
    onSetDefault: () => void;
    onDuplicate: () => void;
    onDelete: () => void;
    onEditFormChange: (field: string, value: string) => void;
}

const TemplateHeader: React.FC<TemplateHeaderProps> = ({
    template,
    isEditing,
    editForm,
    isUpdating,
    onEdit,
    onCancelEdit,
    onSaveEdit,
    onSetDefault,
    onDuplicate,
    onDelete,
    onEditFormChange,
}) => {
    const navigate = useNavigate();

    return (
        <div className="mb-8">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button
                        variant="light"
                        isIconOnly
                        onPress={() => navigate(`${mainPath}/kanban/templates`)}
                        className="text-gray-600 dark:text-gray-400"
                    >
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
                            <path d="m12 19-7-7 7-7" />
                            <path d="M19 12H5" />
                        </svg>
                    </Button>
                    <div>
                        {isEditing ? (
                            <div className="space-y-2">
                                <Input
                                    value={editForm.title}
                                    onChange={(e) => onEditFormChange("title", e.target.value)}
                                    placeholder="Template title"
                                    variant="bordered"
                                    size="lg"
                                    className="text-3xl font-bold"
                                />
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center gap-3">
                                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                        {template.title}
                                    </h1>
                                    {template.isDefault && (
                                        <Chip color="success" variant="flat" size="sm">
                                            Default
                                        </Chip>
                                    )}
                                </div>
                                {template.description && (
                                    <p className="text-gray-600 dark:text-gray-400 mt-2">
                                        {template.description}
                                    </p>
                                )}
                            </>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {isEditing ? (
                        <>
                            <Button
                                variant="light"
                                onPress={onCancelEdit}
                                disabled={isUpdating}
                            >
                                Cancel
                            </Button>
                            <Button
                                color="primary"
                                onPress={onSaveEdit}
                                isLoading={isUpdating}
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white"
                            >
                                Save Changes
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button
                                variant="flat"
                                color="primary"
                                onPress={onEdit}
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
                                Edit
                            </Button>

                            <Dropdown>
                                <DropdownTrigger>
                                    <Button
                                        variant="light"
                                        isIconOnly
                                        className="text-gray-600 dark:text-gray-400"
                                    >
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
                                            <circle cx="12" cy="12" r="1" />
                                            <circle cx="12" cy="5" r="1" />
                                            <circle cx="12" cy="19" r="1" />
                                        </svg>
                                    </Button>
                                </DropdownTrigger>
                                <DropdownMenu aria-label="Template actions">
                                    {[
                                        ...(!template.isDefault ? [{
                                            key: "set-default",
                                            label: "Set as Default",
                                            onPress: onSetDefault,
                                            startContent: (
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
                                            )
                                        }] : []),
                                        {
                                            key: "duplicate",
                                            label: "Duplicate",
                                            onPress: onDuplicate,
                                            startContent: (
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
                                            )
                                        },
                                        {
                                            key: "delete",
                                            label: "Delete",
                                            onPress: onDelete,
                                            className: "text-danger",
                                            color: "danger" as const,
                                            startContent: (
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
                                            )
                                        }
                                    ].map((item) => (
                                        <DropdownItem
                                            key={item.key}
                                            onPress={item.onPress}
                                            startContent={item.startContent}
                                            className={item.className}
                                            color={item.color}
                                        >
                                            {item.label}
                                        </DropdownItem>
                                    ))}
                                </DropdownMenu>
                            </Dropdown>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TemplateHeader;
