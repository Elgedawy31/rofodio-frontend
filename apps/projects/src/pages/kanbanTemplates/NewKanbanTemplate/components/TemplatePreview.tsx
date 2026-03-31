import React from "react";
import { Card, CardBody, CardHeader, Chip } from "@heroui/react";
import { KanbanTemplateColumn } from "@/types/kanbanTemplate.type";

interface TemplatePreviewProps {
    title: string;
    description?: string;
    columns: Omit<KanbanTemplateColumn, "_id">[];
    isDefault: boolean;
}

const TemplatePreview: React.FC<TemplatePreviewProps> = ({
    title,
    description,
    columns,
    isDefault,
}) => {
    return (
        <Card className="sticky top-6 shadow-lg border-0 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <CardHeader className="pb-4">
                <div className="flex items-center justify-between w-full">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Template Preview
                    </h3>
                    {isDefault && (
                        <Chip
                            size="sm"
                            color="primary"
                            variant="flat"
                            className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                        >
                            Default
                        </Chip>
                    )}
                </div>
            </CardHeader>
            <CardBody className="space-y-4">
                {/* Template Info */}
                <div className="space-y-2">
                    <h4 className="font-medium text-gray-900 dark:text-white text-base">
                        {title}
                    </h4>
                    {description && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                            {description}
                        </p>
                    )}
                </div>

                {/* Columns Preview */}
                <div className="space-y-3">
                    <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Columns ({columns.length})
                    </h5>
                    <div className="space-y-2">
                        {columns.map((column, index) => (
                            <div
                                key={index}
                                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600"
                            >
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 w-6">
                                        {column.order}
                                    </span>
                                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                                        {column.title}
                                    </span>
                                </div>
                                {column.isDefault && (
                                    <Chip
                                        size="sm"
                                        color="success"
                                        variant="flat"
                                        className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                    >
                                        Default
                                    </Chip>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Mini Kanban Board Preview */}
                <div className="space-y-3">
                    <h5 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Board Preview
                    </h5>
                    <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3">
                        <div className="flex gap-2 overflow-x-auto">
                            {columns.map((column, index) => (
                                <div
                                    key={index}
                                    className="flex-shrink-0 w-20 bg-white dark:bg-gray-600 rounded border border-gray-200 dark:border-gray-500"
                                >
                                    <div className="p-2 border-b border-gray-200 dark:border-gray-500">
                                        <div className="text-xs font-medium text-gray-900 dark:text-white truncate">
                                            {column.title}
                                        </div>
                                        {column.isDefault && (
                                            <div className="w-2 h-2 bg-green-500 rounded-full mt-1"></div>
                                        )}
                                    </div>
                                    <div className="p-2 space-y-1">
                                        {/* Sample task cards */}
                                        <div className="h-4 bg-gray-200 dark:bg-gray-500 rounded text-xs"></div>
                                        {index === 0 && (
                                            <div className="h-4 bg-gray-200 dark:bg-gray-500 rounded text-xs"></div>
                                        )}
                                        {index === 1 && (
                                            <div className="h-4 bg-blue-200 dark:bg-blue-600 rounded text-xs"></div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Usage Info */}
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-start gap-2">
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
                            className="text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0"
                        >
                            <circle cx="12" cy="12" r="10"></circle>
                            <path d="M12 16v-4"></path>
                            <path d="M12 8h.01"></path>
                        </svg>
                        <div className="text-xs text-blue-800 dark:text-blue-300">
                            <p className="font-medium mb-1">How to use this template:</p>
                            <ul className="space-y-1 text-blue-700 dark:text-blue-400">
                                <li>• Select when creating new projects</li>
                                <li>• Columns will be automatically created</li>
                                <li>• Tasks move through the workflow</li>
                                {isDefault && <li>• Used by default for new projects</li>}
                            </ul>
                        </div>
                    </div>
                </div>
            </CardBody>
        </Card>
    );
};

export default TemplatePreview;
