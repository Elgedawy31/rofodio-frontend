import React from "react";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { useFormContext, Controller } from "react-hook-form";
import UniTextInput from "@rofodio/ui/uni-text-input"
import InputWithParams from "@/components/client/Inputs/InputWithParams";
import UniDateTimePicker from "@rofodio/ui/uni-data-input";
import { useProjects } from "@/lib/actions/projects.actions";
import { useTags } from "@/lib/actions/tags.actions";
import { useMilestones } from "@/lib/actions/milestones.actions";
import { Project } from "@/types/project.type";

// Note: You may need to create this hook in the CRM app or import from a shared package
// For now, I'll create a placeholder that you can replace with the actual implementation
const useKanbanTemplates = ({ page, limit }: { page: number; limit: number }) => {
    // This is a placeholder - replace with actual implementation
    return { data: { data: [] } };
};
import UniSkeleton from "@rofodio/ui/uni-skeleton";
import { useProFormUpdate } from "@/hooks/useProcedureForm";
import { logger } from "@/utils/logger";
import { convertToCalendarDateTime, fromUtcToLocalString, toUtcIso } from "@/utils";

// Interface for milestone objects
interface Milestone {
    _id: string;
    name: string;
    [key: string]: any;
}

// Create a stable version of the metadata to prevent unnecessary rerenders
const useStableMetadata = (metadata: Record<string, unknown>) => {
    const metadataRef = React.useRef(metadata);

    // Only update the ref if the metadata has actually changed
    React.useEffect(() => {
        if (JSON.stringify(metadataRef.current) !== JSON.stringify(metadata)) {
            metadataRef.current = metadata;
        }
    }, [metadata]);

    return metadataRef.current;
};

// Memoized input component to prevent unnecessary rerenders
const MemoizedInputWithParams = React.memo(InputWithParams);

export default function CreateJob({ metadata, onSave, index, nodeId, nodePath }: CommandComponentProps) {
    // Use a stable reference to metadata to prevent unnecessary rerenders
    const stableMetadata = useStableMetadata(metadata);
    const {
        control,
        watch,
        setValue,
        getValues,
        formState: { errors },
    } = useFormContext();

    // Generate the metadata path - either use the nodePath with metadata suffix or fall back to old behavior
    const baseMetadataPath = nodePath ? `${nodePath}.metadata` : `actions.${index}.metadata`;

    // Reference to track if the component has been initialized
    const hasInitializedRef = React.useRef(false);

    // Cast setValue and getValues to the expected types
    const setValueTyped = setValue as any;
    const getValuesTyped = getValues as any;

    // Get the original update functions
    const { handleInputChange, handleSelectChange: originalHandleSelectChange, immediateFlushUpdates } = useProFormUpdate({
        index,
        stableMetadata,
        onSave,
        setValue: setValueTyped,
        getValues: getValuesTyped,
        basePath: baseMetadataPath,
    });

    // Create a debounced version of the update function for project changes
    const debouncedProjectUpdate = React.useCallback(
        (() => {
            let timeoutId: NodeJS.Timeout | null = null;
            return (value: string) => {
                if (timeoutId) {
                    clearTimeout(timeoutId);
                }
                timeoutId = setTimeout(() => {
                    originalHandleSelectChange("project", value);
                    timeoutId = null;
                }, 300); // 300ms debounce time
            };
        })(),
        [originalHandleSelectChange]
    );

    // Create a modified version of handleSelectChange that uses debouncing for project changes
    const handleSelectChange = React.useCallback(
        (field: string, value: any) => {
            // Use debounced version for project changes
            if (field === "project") {
                debouncedProjectUpdate(value);
            } else {
                originalHandleSelectChange(field, value);
            }
        },
        [originalHandleSelectChange, debouncedProjectUpdate]
    );

    const [selectedProject, setSelectedProject] = React.useState<Project | null>(null);
    const [teamMemberOptions, setTeamMemberOptions] = React.useState<{ value: string; label: string }[]>([]);
    const [previousProjectId, setPreviousProjectId] = React.useState<string | null>(null);

    // Node-specific state for milestone selection
    const [milestoneValue, setMilestoneValue] = React.useState("");

    const skeletonHeight = "56px";

    // Watch for changes in the fields with the proper path
    const project = watch(`${baseMetadataPath}.project`);
    const teamManager = watch(`${baseMetadataPath}.teamManager`);
    const teamMembers = watch(`${baseMetadataPath}.teamMembers`) || [];

    // Fetch data
    const { data: projects, isPending: isProjectsLoading } = useProjects({
        page: 1,
        limit: 100,
    });
    const { data: milestonesData } = useMilestones({ page: 1, limit: 100 });
    const { data: tagsData } = useTags({ page: 1, limit: 100 });
    const { data: kanbanTemplatesData } = useKanbanTemplates({ page: 1, limit: 100 });

    // Derived options
    const projectsOptions = projects?.data.map((project) => ({
        value: project._id,
        label: project.name,
    }));

    const milestoneOptions = milestonesData?.data.map((milestone) => ({
        value: milestone._id,
        label: milestone.name,
        obj: milestone,
    }));

    const tagOptions = tagsData?.data.map((tag) => ({
        value: tag.id,
        label: tag.name,
    }));

    const kanbanTemplateOptions = kanbanTemplatesData?.data.map((template: any) => ({
        value: template._id,
        label: template.title,
    }));

    // Initialize component with metadata (only once per node)
    React.useEffect(() => {
        if (!stableMetadata || hasInitializedRef.current) return;

        logger.log(`Initializing CreateJob for node ${nodeId} with metadata:`, stableMetadata);

        // Set form values from metadata with shouldDirty flag
        setValueTyped(`${baseMetadataPath}.title`, stableMetadata.title || "", {
            shouldDirty: true,
        });
        setValueTyped(`${baseMetadataPath}.description`, stableMetadata.description || "", { shouldDirty: true });
        setValueTyped(`${baseMetadataPath}.project`, stableMetadata.project || "", {
            shouldDirty: true,
        });
        setValueTyped(`${baseMetadataPath}.teamManager`, stableMetadata.teamManager || "", { shouldDirty: true });
        setValueTyped(`${baseMetadataPath}.teamMembers`, stableMetadata.teamMembers || [], { shouldDirty: true });
        setValueTyped(`${baseMetadataPath}.budget`, stableMetadata.budget || "", {
            shouldDirty: true,
        });
        setValueTyped(`${baseMetadataPath}.startDate`, fromUtcToLocalString(stableMetadata.startDate as string) || "", { shouldDirty: true });
        setValueTyped(`${baseMetadataPath}.estimatedEndDate`, fromUtcToLocalString(stableMetadata.endDate as string) || "", {
            shouldDirty: true,
        });
        setValueTyped(`${baseMetadataPath}.tags`, stableMetadata.tags || [], {
            shouldDirty: true,
        });
        setValueTyped(`${baseMetadataPath}.kanbanTemplateId`, stableMetadata.kanbanTemplateId || "", {
            shouldDirty: true,
        });
        setValueTyped(`${baseMetadataPath}.nodeId`, nodeId || "", {
            shouldDirty: true,
        });

        // Set milestone from metadata (critical for node-specific state)
        const milestone = stableMetadata.milestone as Milestone | undefined;
        if (milestone && milestone._id) {
            logger.log(`Setting milestone ${milestone._id} for node ${nodeId}`);
            setMilestoneValue(milestone._id);
            setValueTyped(`${baseMetadataPath}.milestone`, milestone, {
                shouldDirty: true,
            });
            setValueTyped(`${baseMetadataPath}.milestoneId`, milestone._id, {
                shouldDirty: true,
            });
        } else {
            setMilestoneValue("");
        }

        // Mark as initialized
        hasInitializedRef.current = true;
    }, [stableMetadata, setValueTyped, baseMetadataPath, nodeId]);

    // Reset initialization flag when component unmounts or node changes
    // but don't flush updates immediately to prevent remounting issues
    React.useEffect(() => {
        return () => {
            logger.log(`Cleaning up CreateJob node ${nodeId}`);
            hasInitializedRef.current = false;
            // Don't call immediateFlushUpdates() here as it may trigger remounting
        };
    }, [nodeId]);

    // Memoize team member options to prevent unnecessary recalculations
    const memoizedTeamMemberOptions = React.useMemo(() => {
        if (!selectedProject?.teamMembers || selectedProject.teamMembers.length === 0) {
            return [];
        }

        return selectedProject.teamMembers.map((member) => ({
            value: member._id,
            label: member.user.fullName,
        }));
    }, [selectedProject?.teamMembers]);

    // Memoize filtered team manager options
    const filteredManagerOptions = React.useMemo(() => {
        return memoizedTeamMemberOptions.filter(member =>
            !teamMembers.some((m: unknown) => m === member.value)
        );
    }, [memoizedTeamMemberOptions, teamMembers]);

    // Memoize filtered team members options
    const filteredMemberOptions = React.useMemo(() => {
        return memoizedTeamMemberOptions.filter(member =>
            member.value !== teamManager
        );
    }, [memoizedTeamMemberOptions, teamManager]);

    // Effect to update selectedProject when project selection changes
    React.useEffect(() => {
        // Skip if project is the same as before to prevent unnecessary rerenders
        if (project === previousProjectId) {
            return;
        }

        if (project && projects?.data) {
            const foundProject = projects.data.find((p) => p._id === project);
            if (foundProject) {
                // Only update state if the project has changed
                setSelectedProject(foundProject);
                setPreviousProjectId(project);

                // We don't need to set teamMemberOptions here anymore
                // as we're using the memoized version based on selectedProject
            }
        } else {
            setSelectedProject(null);
            setTeamMemberOptions([]);
            setPreviousProjectId(null);
        }
    }, [project, projects?.data, previousProjectId]);

    // Update teamMemberOptions when selectedProject changes
    React.useEffect(() => {
        if (selectedProject?.teamMembers && selectedProject.teamMembers.length > 0) {
            setTeamMemberOptions(memoizedTeamMemberOptions);
        } else {
            setTeamMemberOptions([]);
        }
    }, [selectedProject, memoizedTeamMemberOptions]);

    return (
        <div className="space-y-4">
            {/* Title */}
            <Controller
                name={`${baseMetadataPath}.title`}
                control={control}
                render={({ field }) => (
                    <MemoizedInputWithParams
                        type="text"
                        label="Title"
                        placeholder="Enter job title"
                        isRequired
                        value={field.value}
                        onChange={(value) => handleInputChange("title", value)}
                    />
                )}
            />

            {/* Description */}
            <Controller
                name={`${baseMetadataPath}.description`}
                control={control}
                render={({ field }) => (
                    <MemoizedInputWithParams
                        type="textarea"
                        label="Description"
                        placeholder="Enter job description"
                        minRows={3}
                        isRequired
                        value={field.value}
                        onChange={(value) => handleInputChange("description", value)}
                    />
                )}
            />

            {/* Project */}
            {isProjectsLoading ? (
                <UniSkeleton rounded height={skeletonHeight} />
            ) : projectsOptions && projectsOptions.length > 0 ? (
                <Controller
                    name={`${baseMetadataPath}.project`}
                    control={control}
                    render={({ field }) => (
                        // @ts-ignore
                        <UniTextInput
                            type="select"
                            label="Project"
                            placeholder="Select project"
                            isRequired
                            options={projectsOptions}
                            value={field.value}
                            onChange={(e) => {
                                field.onChange(e);
                                handleSelectChange("project", e.target.value as string);
                            }}
                        />
                    )}
                />
            ) : (
                <UniSkeleton rounded height={skeletonHeight} />
            )}

            {/* Team Manager */}
            {memoizedTeamMemberOptions.length > 0 ? (
                <Controller
                    name={`${baseMetadataPath}.teamManager`}
                    control={control}
                    render={({ field }) => (
                        // @ts-ignore
                        <UniTextInput
                            type="select"
                            label="Team Manager"
                            placeholder="Select team manager"
                            options={filteredManagerOptions}
                            isRequired
                            value={field.value}
                            onChange={(e) => {
                                field.onChange(e);
                                handleSelectChange("teamManager", e.target.value as string);
                            }}
                        />
                    )}
                />
            ) : selectedProject ? (
                <div className="p-3 border border-red-300 bg-red-50 rounded-md text-red-600">
                    No team members available in the selected project. Please add team members to the project first.
                </div>
            ) : null}

            {/* Team Members */}
            {memoizedTeamMemberOptions.length > 0 ? (
                <Controller
                    name={`${baseMetadataPath}.teamMembers`}
                    control={control}
                    render={({ field }) => (
                        <UniTextInput
                            label="Team Members"
                            type="select"
                            options={filteredMemberOptions}
                            multiple={true}
                            isRequired
                            placeholder="Select team members"
                            value={field.value}
                            onChange={(e) => {
                                const value = e.target.value;
                                field.onChange(e);
                                handleSelectChange("teamMembers", value);
                            }}
                        />
                    )}
                />
            ) : null}

            {/* Budget */}
            <Controller
                name={`${baseMetadataPath}.budget`}
                control={control}
                render={({ field }) => (
                    <UniTextInput
                        type="text"
                        label="Budget"
                        placeholder="Budget"
                        isRequired
                        value={field.value}
                        onChange={(e) => {
                            const value = e.target.value;
                            const numberRegex = /^[1-9]\d*$/;
                            if (numberRegex.test(value) || value.trim() === "") {
                                field.onChange(value);
                                handleInputChange("budget", value);
                            }
                        }}
                    />
                )}
            />
            <div className="space-y-4 md:space-y-0 md:flex gap-4">
                {/* Start Date */}
                <Controller
                    name={`${baseMetadataPath}.startDate`}
                    control={control}
                    render={({ field }) => (
                        <UniDateTimePicker
                            label="Start Date"
                            mode="date"
                            labelPlacement="inside"
                            isRequired
                            isDisabled={selectedProject?.startDate ? false : true}
                            value={field.value ? convertToCalendarDateTime(field.value) : undefined}
                            onChange={(value) => handleInputChange("startDate", toUtcIso(value?.toString() as string) || "")}
                            errorMessage={errors.startDate?.message?.toString()}
                            minValue={selectedProject?.startDate ? convertToCalendarDateTime(selectedProject.startDate.split("T")[0]) : undefined}
                            maxValue={
                                selectedProject?.estimatedEndDate
                                    ? convertToCalendarDateTime(selectedProject?.estimatedEndDate.split("T")[0])
                                    : undefined
                            }
                        />
                    )}
                />
                {/* End Date */}
                <Controller
                    name={`${baseMetadataPath}.estimatedEndDate`}
                    control={control}
                    render={({ field }) => (
                        <UniDateTimePicker
                            label="End Date"
                            mode="date"
                            labelPlacement="inside"
                            isRequired
                            isDisabled={selectedProject?.startDate ? false : true}
                            errorMessage={errors.estimatedEndDate?.message?.toString()}
                            value={field.value ? convertToCalendarDateTime(field.value) : undefined}
                            onChange={(value) => handleInputChange("estimatedEndDate", toUtcIso(value?.toString() as string) || "")}
                            minValue={
                                watch(`${baseMetadataPath}.startDate`)
                                    ? convertToCalendarDateTime(watch(`${baseMetadataPath}.startDate`).split("T")[0])
                                    : selectedProject?.startDate
                                        ? convertToCalendarDateTime(selectedProject.startDate.split("T")[0])
                                        : undefined
                            }
                            maxValue={
                                selectedProject?.estimatedEndDate
                                    ? convertToCalendarDateTime(selectedProject.estimatedEndDate.split("T")[0])
                                    : undefined
                            }
                        />
                    )}
                />
            </div>

            {/* Tags */}
            {tagOptions && tagOptions.length > 0 && (
                <Controller
                    name={`${baseMetadataPath}.tags`}
                    control={control}
                    render={({ field }) => (
                        <UniTextInput
                            label="Tags"
                            placeholder="Choose tags"
                            type="select"
                            options={tagOptions}
                            multiple={true}
                            value={field.value}
                            onChange={(e) => {
                                field.onChange(e);
                                handleSelectChange("tags", e.target.value);
                            }}
                        />
                    )}
                />
            )}

            {/* Milestone */}
            {milestoneOptions && milestoneOptions.length > 0 && (
                <UniTextInput
                    type="select"
                    label="Milestone"
                    placeholder="Select milestone"
                    options={milestoneOptions}
                    value={milestoneValue}
                    onChange={(e) => {
                        const value = e.target.value as string;
                        logger.log(`Milestone changed to ${value} for node ${nodeId}`);

                        // Update local state
                        setMilestoneValue(value);

                        // Find the milestone object
                        const option = milestoneOptions.find((opt) => opt.value === value);
                        if (option) {
                            // Update form and metadata
                            setValueTyped(`${baseMetadataPath}.milestoneId`, value, {
                                shouldDirty: true,
                            });
                            setValueTyped(`${baseMetadataPath}.milestone`, option.obj, {
                                shouldDirty: true,
                            });

                            // Use the update handlers for immediate persistence
                            handleSelectChange("milestoneId", value);
                            handleSelectChange("milestone", option.obj);

                            // Force immediate update
                            immediateFlushUpdates();
                        }
                    }}
                />
            )}

            {/* Kanban Template */}
            {kanbanTemplateOptions && kanbanTemplateOptions.length > 0 && (
                <Controller
                    name={`${baseMetadataPath}.kanbanTemplateId`}
                    control={control}
                    render={({ field }) => (
                        <UniTextInput
                            type="select"
                            label="Kanban Template (Optional)"
                            placeholder="Select kanban template"
                            options={kanbanTemplateOptions}
                            value={field.value}
                            onChange={(e) => {
                                field.onChange(e);
                                handleSelectChange("kanbanTemplateId", e.target.value as string);
                            }}
                        />
                    )}
                />
            )}
        </div>
    );
}
