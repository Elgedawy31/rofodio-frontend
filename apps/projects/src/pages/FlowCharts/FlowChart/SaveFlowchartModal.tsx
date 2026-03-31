import React, { useEffect, useState } from "react";
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
    Input,
    Textarea,
    Select,
    SelectItem,
    Chip,
} from "@heroui/react";
import { Plus, Tag as TagIcon } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useProjects } from "@/lib/actions/projects.actions";
import { useTags } from "@/lib/actions/tags.actions";
import { Project } from "@/types/project.type";
import { Tag } from "@/types/tags.types";
import { flowchartSchema, type FlowchartFormData } from "@/lib/schemas/flowchart.schema";
import logger from "@/utils/logger";

interface SaveFlowchartModalProps {
    selectedProject: { value: string; label: string } | null;
    setSelectedProject: (
        project: { value: string; label: string } | null
    ) => void;
    selectedTask: string | null;
    setSelectedTask: (task: string) => void;
    modalOpen: boolean;
    setModalOpen: (open: boolean) => void;
    setConfirmSelectProject: (confirm: boolean) => void;
    setConfirmSelectTask: (confirm: boolean) => void;
    flowchartFileName: string;
    setFlowchartFileName: (name: string) => void;
    projectId?: string;
    taskId?: string;
    taskTypeFlow: string;
    setTaskTypeFlow: (type: string) => void;
    isLoading: boolean;
    onSave?: (formData: FlowchartFormData) => void; // New callback to trigger save directly with form data
    onCancel?: () => void; // New callback to handle cancel/close
    existingFlowchart?: {
        title: string;
        description: string;
        project?: string;
        tags: string[];
    } | null; // Add existing flowchart data
}

const SaveFlowchartModal: React.FC<SaveFlowchartModalProps> = ({
    selectedProject,
    setSelectedProject,
    modalOpen,
    setModalOpen,
    setConfirmSelectProject,
    flowchartFileName,
    setFlowchartFileName,
    projectId,
    isLoading,
    onSave,
    onCancel,
    existingFlowchart,
}) => {
    const [searchTags, setSearchTags] = useState("");
    logger.debug("SaveFlowchartModal Props:", existingFlowchart)
    // React Hook Form setup with Zod validation
    const {
        control,
        handleSubmit,
        watch,
        setValue,
        reset,
        formState: { errors, isValid, isDirty },
    } = useForm<FlowchartFormData>({
        resolver: zodResolver(flowchartSchema),
        defaultValues: {
            title: flowchartFileName || "",
            description: "",
            project: projectId || selectedProject?.value || "",
            tags: [],
        },
        mode: "onChange",
    });
    console.log("Flowchart Form Errors:", errors);
    // Watch form values for real-time updates
    const watchedTags = watch("tags");
    const watchedDescription = watch("description");

    // Fetch Projects
    const { data: projectsData, isPending: isLoadingProjects } = useProjects({});

    // Fetch Tags with search
    const { data: tagsData, isPending: isLoadingTags } = useTags({
        search: searchTags,
        limit: 50,
    });

    const projects = projectsData?.data || [];
    const tags = tagsData?.data || [];

    // Update form when flowchartFileName changes
    useEffect(() => {
        setValue("title", flowchartFileName || "");
    }, [flowchartFileName, setValue]);

    // Update form when projectId or selectedProject changes
    useEffect(() => {
        setValue("project", projectId || selectedProject?.value || "");
    }, [projectId, selectedProject, setValue]);

    // Update form when existing flowchart data is available
    useEffect(() => {
        if (existingFlowchart) {
            setValue("title", existingFlowchart.title);
            setValue("description", existingFlowchart.description);
            setValue("project", existingFlowchart.project || "");
            setValue("tags", existingFlowchart.tags || []);
        }
    }, [existingFlowchart, setValue]);

    const handleTagSelection = (tagId: string) => {
        const currentTags = watchedTags || [];
        const isSelected = currentTags.includes(tagId);

        if (isSelected) {
            // Remove tag
            setValue("tags", currentTags.filter(id => id !== tagId), { shouldValidate: true });
        } else {
            // Add tag (max 10)
            if (currentTags.length < 10) {
                setValue("tags", [...currentTags, tagId], { shouldValidate: true });
            }
        }
    };

    const handleRemoveTag = (tagId: string) => {
        const currentTags = watchedTags || [];
        setValue("tags", currentTags.filter(id => id !== tagId), { shouldValidate: true });
    };

    const onSubmit = (data: FlowchartFormData) => {
        // Update the flowchart file name with the title
        setFlowchartFileName(data.title);

        // Update selected project if one was chosen
        if (data.project) {
            const selectedProj = projects.find((p: Project) => p.id === data.project);
            if (selectedProj) {
                setSelectedProject({
                    value: selectedProj.id,
                    label: selectedProj.name,
                });
            }
        } else {
            setSelectedProject(null);
        }

        // Set confirmation states
        setConfirmSelectProject(true);

        // Directly trigger the save action with form data
        if (onSave) {
            onSave(data);
        }
    };

    const handleClose = () => {
        setModalOpen(false);
        // Reset form to default values
        reset({
            title: "",
            description: "",
            project: "",
            tags: [],
        });
        setSearchTags("");

        // Call the cancel callback to clear pending data
        if (onCancel) {
            onCancel();
        }
    };

    const getSelectedTags = () => {
        const currentTags = watchedTags || [];
        return tags.filter((tag: Tag) => currentTags.includes(tag._id));
    };

    const getAvailableTags = () => {
        const currentTags = watchedTags || [];
        return tags.filter((tag: Tag) => !currentTags.includes(tag._id));
    };

    return (
        <Modal
            isOpen={modalOpen}
            onClose={handleClose}
            size="2xl"
            placement="center"
            scrollBehavior="inside"
            classNames={{
                base: "bg-background",
                header: "border-b border-divider",
                body: "py-6",
                footer: "border-t border-divider",
            }}
        >
            <ModalContent>
                <form onSubmit={handleSubmit(onSubmit)}>
                    {/* Header */}
                    <ModalHeader className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-primary/10 rounded-lg">
                                <Plus size={20} className="text-primary" />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-foreground">
                                    {projectId ? "Update Flowchart" : "Create New Flowchart"}
                                </h2>
                                <p className="text-sm text-default-500">
                                    Fill in the details for your flowchart
                                </p>
                            </div>
                        </div>
                    </ModalHeader>

                    {/* Body */}
                    <ModalBody className="space-y-6">
                        {/* Title */}
                        <div className="space-y-2">
                            <Controller
                                name="title"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        {...field}
                                        label="Title"
                                        placeholder="Enter flowchart title"
                                        isInvalid={!!errors.title}
                                        errorMessage={errors.title?.message}
                                        variant="bordered"
                                        size="lg"
                                        isRequired
                                        classNames={{
                                            label: "text-foreground font-medium",
                                            input: "text-foreground",
                                        }}
                                    />
                                )}
                            />
                        </div>

                        {/* Description */}
                        <div className="space-y-2">
                            <Controller
                                name="description"
                                control={control}
                                render={({ field }) => (
                                    <Textarea
                                        {...field}
                                        label="Description"
                                        placeholder="Describe what this flowchart represents..."
                                        isInvalid={!!errors.description}
                                        errorMessage={errors.description?.message}
                                        variant="bordered"
                                        size="lg"
                                        minRows={3}
                                        maxRows={5}
                                        isRequired
                                        classNames={{
                                            label: "text-foreground font-medium",
                                            input: "text-foreground",
                                        }}
                                    />
                                )}
                            />
                            <p className="text-xs text-default-400">
                                {(watchedDescription || "").length}/500 characters
                            </p>
                        </div>

                        {/* Project Selection (Optional) */}
                        <div className="space-y-2">
                            <Controller
                                name="project"
                                control={control}
                                render={({ field }) => (
                                    <Select
                                        {...field}
                                        label="Project (Optional)"
                                        placeholder="Select a project to associate with"
                                        selectedKeys={field.value ? [field.value] : []}
                                        onSelectionChange={(keys) => {
                                            const selectedKey = Array.from(keys)[0] as string;
                                            field.onChange(selectedKey || "");
                                        }}
                                        variant="bordered"
                                        size="lg"
                                        isLoading={isLoadingProjects}
                                        classNames={{
                                            label: "text-foreground font-medium",
                                            value: "text-foreground",
                                        }}
                                    >
                                        {projects.map((project: Project) => (
                                            <SelectItem key={project.id} value={project.id}>
                                                {project.name}
                                            </SelectItem>
                                        ))}
                                    </Select>
                                )}
                            />
                        </div>

                        {/* Tags Selection */}
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-foreground mb-2 block">
                                    Tags (Optional)
                                </label>
                                <p className="text-xs text-default-500 mb-3">
                                    Select up to 10 tags to categorize your flowchart
                                </p>
                            </div>

                            {/* Selected Tags */}
                            {watchedTags && watchedTags.length > 0 && (
                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-foreground">Selected Tags:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {getSelectedTags().map((tag: Tag) => (
                                            <Chip
                                                key={tag._id}
                                                onClose={() => handleRemoveTag(tag._id)}
                                                variant="flat"
                                                color="primary"
                                                size="sm"
                                                startContent={<TagIcon size={12} />}
                                            >
                                                {tag.name}
                                            </Chip>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Tag Search */}
                            <Input
                                placeholder="Search tags..."
                                value={searchTags}
                                onChange={(e) => setSearchTags(e.target.value)}
                                variant="bordered"
                                startContent={<TagIcon size={16} className="text-default-400" />}
                                classNames={{
                                    input: "text-foreground",
                                }}
                            />

                            {/* Available Tags */}
                            <div className="max-h-40 overflow-y-auto border border-divider rounded-lg p-3">
                                {isLoadingTags ? (
                                    <div className="text-center py-4">
                                        <div className="animate-spin w-5 h-5 border-2 border-primary border-t-transparent rounded-full mx-auto"></div>
                                        <p className="text-sm text-default-500 mt-2">Loading tags...</p>
                                    </div>
                                ) : getAvailableTags().length > 0 ? (
                                    <div className="flex flex-wrap gap-2">
                                        {getAvailableTags().map((tag: Tag) => (
                                            <Chip
                                                key={tag._id}
                                                onClick={() => handleTagSelection(tag._id)}
                                                variant="bordered"
                                                size="sm"
                                                className="cursor-pointer hover:bg-primary/10 transition-colors"
                                                startContent={<TagIcon size={12} />}
                                            >
                                                {tag.name}
                                            </Chip>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-default-400 text-center py-4">
                                        {searchTags ? 'No tags found matching your search' : 'No tags available'}
                                    </p>
                                )}
                            </div>

                            {/* Tags Error */}
                            {errors.tags && (
                                <p className="text-xs text-danger">{errors.tags.message}</p>
                            )}

                            <p className="text-xs text-default-400">
                                {(watchedTags || []).length}/10 tags selected
                            </p>
                        </div>
                    </ModalBody>

                    {/* Footer */}
                    <ModalFooter className="gap-3">
                        <Button
                            type="button"
                            variant="bordered"
                            onPress={handleClose}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            color="primary"
                            className="flex-1"
                            isLoading={isLoading}
                        // isDisabled={!isValid || !isDirty}
                        >
                            {isLoading
                                ? "Processing..."
                                : "Save Flowchart"}
                        </Button>
                    </ModalFooter>
                </form>
            </ModalContent>
        </Modal>
    );
};

export default SaveFlowchartModal;
