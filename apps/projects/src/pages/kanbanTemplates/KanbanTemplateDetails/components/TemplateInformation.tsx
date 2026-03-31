import React from "react";
import { Card, CardBody, CardHeader, Textarea } from "@heroui/react";
import { KanbanTemplate } from "@/types/kanbanTemplate.type";

interface TemplateInformationProps {
    template: KanbanTemplate;
    isEditing: boolean;
    editForm: {
        title: string;
        description: string;
    };
    onEditFormChange: (field: string, value: string) => void;
}

const TemplateInformation: React.FC<TemplateInformationProps> = ({
    template,
    isEditing,
    editForm,
    onEditFormChange,
}) => {
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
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
                                onChange={(e) => onEditFormChange("description", e.target.value)}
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
    );
};

export default TemplateInformation;
