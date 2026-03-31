import React from "react";
import { parseDate } from "@internationalized/date";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { useFormContext, Controller } from "react-hook-form";
import UniTextInput from "@rofodio/ui/uni-text-input"
import InputWithParams from "@/components/client/Inputs/InputWithParams";
import UniDateTimePicker from "@rofodio/ui/uni-data-input";
import { useProjects } from "@/lib/actions/projects.actions";
import { useTags } from "@/lib/actions/tags.actions";
import { useMilestones } from "@/lib/actions/milestones.actions";
import { Project } from "@/types/project.type";
import UniSkeleton from "@rofodio/ui/uni-skeleton";
import Job from "@/types/job.type";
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

export default function CreateTask({
    metadata,
    onSave,
    index,
    nodeId,
    nodePath,
}: CommandComponentProps) {
    // Use a stable reference to metadata to prevent unnecessary rerenders
    const stableMetadata = useStableMetadata(metadata);
    const {
        control,
        setValue,
        getValues,
        formState: { errors },
    } = useFormContext();

    // Reference to track if the component has been initialized
    const hasInitializedRef = React.useRef(false);

    // Generate the metadata path - either use the nodePath with metadata suffix or fall back to old behavior
    const baseMetadataPath = nodePath
        ? `${nodePath}.metadata`
        : `actions.${index}.metadata`;

    // Cast setValue and getValues to the expected types
    const setValueTyped = setValue as any;
    const getValuesTyped = getValues as any;

    const { handleInputChange, handleSelectChange, immediateFlushUpdates } =
        useProFormUpdate({
            index,
            stableMetadata,
            onSave,
            setValue: setValueTyped,
            getValues: getValuesTyped,
            basePath: baseMetadataPath,
        });

    // Node-specific state variables to prevent sharing between nodes
    const [titleValue, setTitleValue] = React.useState("");
    const [descriptionValue, setDescriptionValue] = React.useState("");
    const [statusValue, setStatusValue] = React.useState("");
    const [priorityValue, setPriorityValue] = React.useState("");
    const [projectValue, setProjectValue] = React.useState("");
    const [jobValue, setJobValue] = React.useState("");
    const [teamMembersValue, setTeamMembersValue] = React.useState<any[]>([]);
    const [startDateValue, setStartDateValue] = React.useState("");
    const [endDateValue, setEndDateValue] = React.useState("");
    const [tagsValue, setTagsValue] = React.useState<any[]>([]);
    const [milestoneValue, setMilestoneValue] = React.useState("");

    // Derived state variables
    const [jobOptions, setJobOptions] = React.useState<
        { value: string; label: string }[]
    >([]);
    const [selectedProject, setSelectedProject] = React.useState<Project | null>(
        null
    );
    const [selectedJob, setSelectedJob] = React.useState<Job | null>(null);
    const [teamMemberOptions, setTeamMemberOptions] = React.useState<
        { value: string; label: string }[]
    >([]);

    const skeletonHeight = "56px";

    // Data fetching
    const { data: projects, isPending: isProjectsLoading } = useProjects({
        page: 1,
        limit: 100,
    });
    const { data: milestonesData } = useMilestones({ page: 1, limit: 100 });
    const { data: tagsData } = useTags({ page: 1, limit: 100 });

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

    // Initialize component with metadata (only once per node)
    React.useEffect(() => {
        if (!stableMetadata || hasInitializedRef.current) return;

        logger.log(
            `Initializing CreateTask for node ${nodeId} with metadata:`,
            stableMetadata
        );

        // Clear all local state first to avoid state sharing between nodes
        setTitleValue("");
        setDescriptionValue("");
        setStatusValue("");
        setPriorityValue("");
        setProjectValue("");
        setJobValue("");
        setTeamMembersValue([]);
        setStartDateValue("");
        setEndDateValue("");
        setTagsValue([]);
        setMilestoneValue("");

        // Set local state and form values from metadata
        if (stableMetadata.title) {
            setTitleValue(stableMetadata.title as string);
            setValueTyped(`${baseMetadataPath}.title`, stableMetadata.title, {
                shouldDirty: true,
            });
        }

        if (stableMetadata.description) {
            setDescriptionValue(stableMetadata.description as string);
            setValueTyped(
                `${baseMetadataPath}.description`,
                stableMetadata.description,
                { shouldDirty: true }
            );
        }

        if (stableMetadata.status) {
            setStatusValue(stableMetadata.status as string);
            setValueTyped(`${baseMetadataPath}.status`, stableMetadata.status, {
                shouldDirty: true,
            });
        }

        if (stableMetadata.priority) {
            setPriorityValue(stableMetadata.priority as string);
            setValueTyped(`${baseMetadataPath}.priority`, stableMetadata.priority, {
                shouldDirty: true,
            });
        }

        if (stableMetadata.project) {
            setProjectValue(stableMetadata.project as string);
            setValueTyped(`${baseMetadataPath}.project`, stableMetadata.project, {
                shouldDirty: true,
            });
        }

        if (stableMetadata.job) {
            setJobValue(stableMetadata.job as string);
            setValueTyped(`${baseMetadataPath}.job`, stableMetadata.job, {
                shouldDirty: true,
            });
        }

        if (stableMetadata.teamMembers) {
            setTeamMembersValue(stableMetadata.teamMembers as any[]);
            setValueTyped(
                `${baseMetadataPath}.teamMembers`,
                stableMetadata.teamMembers,
                { shouldDirty: true }
            );
        }

        if (stableMetadata.startDate) {
            setStartDateValue(stableMetadata.startDate as string);
            setValueTyped(`${baseMetadataPath}.startDate`, fromUtcToLocalString(stableMetadata.startDate as string), {
                shouldDirty: true,
            });
        }

        if (stableMetadata.endDate) {
            setEndDateValue(stableMetadata.endDate as string);
            setValueTyped(`${baseMetadataPath}.endDate`, fromUtcToLocalString(stableMetadata.endDate as string), {
                shouldDirty: true,
            });
        }

        if (stableMetadata.tags) {
            setTagsValue(stableMetadata.tags as any[]);
            setValueTyped(`${baseMetadataPath}.tags`, stableMetadata.tags, {
                shouldDirty: true,
            });
        }

        // Set milestone value if exists
        const milestone = stableMetadata.milestone as Milestone | undefined;
        if (milestone && milestone._id) {
            setMilestoneValue(milestone._id);
            setValueTyped(`${baseMetadataPath}.milestone`, milestone, {
                shouldDirty: true,
            });
        }

        // Store nodeId in metadata for reference
        setValueTyped(`${baseMetadataPath}.nodeId`, nodeId || "", {
            shouldDirty: true,
        });

        // Mark as initialized
        hasInitializedRef.current = true;
    }, [stableMetadata, setValueTyped, baseMetadataPath, nodeId]);

    // Reset initialization flag and flush updates when component unmounts or node changes
    React.useEffect(() => {
        return () => {
            logger.log(`Cleaning up CreateTask node ${nodeId}`);
            hasInitializedRef.current = false;
            immediateFlushUpdates();
        };
    }, [nodeId, immediateFlushUpdates]);

    // Effect to handle project selection
    React.useEffect(() => {
        if (projectValue && projects?.data) {
            const foundProject = projects.data.find((p) => p._id === projectValue);
            if (foundProject) {
                setSelectedProject(foundProject);

                // Update job options
                const jobs =
                    foundProject.jobs?.map((job) => ({
                        value: job._id,
                        label: job.title,
                    })) || [];
                setJobOptions(jobs);

                // Update team members
                const teamMembers =
                    foundProject.teamMembers?.map((member) => ({
                        value: member._id,
                        label: member?.user?.fullName || member?.user?.name?.first + " " + member?.user?.name?.last || "",
                    })) || [];
                setTeamMemberOptions(teamMembers);

                // Handle job selection if we have one
                if (jobValue) {
                    const foundJob = foundProject.jobs?.find((j) => j._id === jobValue);
                    if (foundJob) {
                        setSelectedJob(foundJob);
                    }
                }
            }
        } else {
            // Reset state when no project is selected
            setSelectedProject(null);
            setJobOptions([]);
            setTeamMemberOptions([]);
        }
    }, [projectValue, projects?.data, jobValue]);

    // Effect to handle job selection
    React.useEffect(() => {
        if (jobValue && selectedProject) {
            const foundJob = selectedProject.jobs?.find((j) => j._id === jobValue);
            if (foundJob) {
                setSelectedJob(foundJob);

                // Update team members for job
                if (foundJob.teamMembers?.length > 0) {
                    const teamMembers = foundJob.teamMembers.map((member) => ({
                        value: member._id,
                        label: member?.user?.fullName || member?.user?.name?.first + " " + member?.user?.name?.last || "",
                    }));
                    setTeamMemberOptions(teamMembers);
                }
            }
        } else if (selectedProject) {
            setSelectedJob(null);
        }
    }, [jobValue, selectedProject]);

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
                        placeholder="Enter task title"
                        isRequired
                        value={titleValue}
                        onChange={(value) => {
                            setTitleValue(value);
                            field.onChange(value);
                            handleInputChange("title", value);
                        }}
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
                        placeholder="Enter task description"
                        minRows={3}
                        isRequired
                        value={descriptionValue}
                        onChange={(value) => {
                            setDescriptionValue(value);
                            field.onChange(value);
                            handleInputChange("description", value);
                        }}
                    />
                )}
            />

            {/* Status */}
            <Controller
                name={`${baseMetadataPath}.status`}
                control={control}
                render={({ field }) => (
                    // @ts-ignore
                    <UniTextInput
                        type="select"
                        label="Status"
                        placeholder="Select task status"
                        isRequired
                        options={[
                            { value: "pending", label: "Pending" },
                            { value: "inProgress", label: "In progress" },
                            { value: "completed", label: "Completed" },
                            { value: "onHold", label: "On Hold" },
                            { value: "cancelled", label: "Cancelled" },
                        ]}
                        value={statusValue}
                        onChange={(e) => {
                            const value = e.target.value as string;
                            setStatusValue(value);
                            field.onChange(value);
                            handleSelectChange("status", value);
                        }}
                    />
                )}
            />

            {/* Priority */}
            <Controller
                name={`${baseMetadataPath}.priority`}
                control={control}
                render={({ field }) => (
                    // @ts-ignore
                    <UniTextInput
                        type="select"
                        label="Priority"
                        placeholder="Select task priority"
                        options={[
                            { value: "low", label: "Low" },
                            { value: "medium", label: "Medium" },
                            { value: "high", label: "High" },
                        ]}
                        isRequired
                        value={priorityValue}
                        onChange={(e) => {
                            const value = e.target.value as string;
                            setPriorityValue(value);
                            field.onChange(value);
                            handleSelectChange("priority", value);
                        }}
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
                            placeholder="Select task project"
                            isRequired
                            options={projectsOptions}
                            value={projectValue}
                            onChange={(e) => {
                                const value = e.target.value as string;
                                setProjectValue(value);
                                field.onChange(value);
                                handleSelectChange("project", value);
                            }}
                        />
                    )}
                />
            ) : (
                <UniSkeleton rounded height={skeletonHeight} />
            )}

            {/* Job */}
            {jobOptions && jobOptions.length > 0 && (
                <Controller
                    name={`${baseMetadataPath}.job`}
                    control={control}
                    render={({ field }) => (
                        // @ts-ignore
                        <UniTextInput
                            type="select"
                            label="Job"
                            placeholder="Select task job"
                            options={jobOptions}
                            value={jobValue}
                            onChange={(e) => {
                                const value = e.target.value as string;
                                setJobValue(value);
                                field.onChange(value);
                                handleSelectChange("job", value);
                            }}
                        />
                    )}
                />
            )}

            {/* Team Members */}
            {teamMemberOptions && teamMemberOptions.length > 0 && (
                <Controller
                    name={`${baseMetadataPath}.teamMembers`}
                    control={control}
                    render={({ field }) => (
                        <UniTextInput
                            label="Team Members"
                            type="select"
                            options={teamMemberOptions}
                            multiple={true}
                            isRequired
                            placeholder="Select team members"
                            value={teamMembersValue}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (typeof value === "string") {
                                    const mems = value.split(",");
                                    setTeamMembersValue(mems as any);
                                    field.onChange(mems);
                                    handleSelectChange("teamMembers", mems);
                                } else {
                                    setTeamMembersValue(value as any);
                                    field.onChange(value);
                                    handleSelectChange("teamMembers", value);
                                }
                            }}
                        />
                    )}
                />
            )}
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
                            value={startDateValue ? convertToCalendarDateTime(startDateValue) : undefined}
                            onChange={(value) => {
                                const dateStr = value?.toString() || "";
                                setStartDateValue(dateStr);
                                field.onChange(dateStr);
                                handleInputChange("startDate", toUtcIso(dateStr));
                            }}
                            errorMessage={errors.startDate?.message?.toString()}
                            minValue={
                                selectedJob?.startDate
                                    ? convertToCalendarDateTime(selectedJob.startDate.split("T")[0])
                                    : selectedProject?.startDate
                                        ? convertToCalendarDateTime(selectedProject.startDate.split("T")[0])
                                        : undefined
                            }
                            maxValue={
                                selectedJob?.estimatedEndDate
                                    ? convertToCalendarDateTime(selectedJob.estimatedEndDate.split("T")[0])
                                    : selectedProject?.estimatedEndDate
                                        ? convertToCalendarDateTime(selectedProject.estimatedEndDate.split("T")[0])
                                        : undefined
                            }
                        />
                    )}
                />

                {/* End Date */}
                <Controller
                    name={`${baseMetadataPath}.endDate`}
                    control={control}
                    render={({ field }) => (
                        <UniDateTimePicker
                            label="End Date"
                            mode="date"
                            labelPlacement="inside"
                            isRequired
                            isDisabled={selectedProject?.startDate ? false : true}
                            errorMessage={errors.endDate?.message?.toString()}
                            value={endDateValue ? convertToCalendarDateTime(endDateValue) : undefined}
                            onChange={(value) => {
                                const dateStr = value?.toString() || "";
                                setEndDateValue(dateStr);
                                field.onChange(dateStr);
                                handleInputChange("endDate", toUtcIso(dateStr));
                            }}
                            minValue={
                                startDateValue
                                    ? convertToCalendarDateTime(startDateValue.split("T")[0])
                                    : selectedJob?.startDate
                                        ? convertToCalendarDateTime(selectedJob.startDate.split("T")[0])
                                        : selectedProject?.startDate
                                            ? convertToCalendarDateTime(selectedProject.startDate.split("T")[0])
                                            : undefined
                            }
                            maxValue={
                                selectedJob?.estimatedEndDate
                                    ? convertToCalendarDateTime(selectedJob.estimatedEndDate.split("T")[0])
                                    : selectedProject?.estimatedEndDate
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
                            placeholder="choose tags"
                            type="select"
                            options={tagOptions}
                            multiple={true}
                            isRequired
                            value={tagsValue}
                            onChange={(e) => {
                                const value = e.target.value;
                                setTagsValue(value as any);
                                field.onChange(value);
                                handleSelectChange("tags", value);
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
                    placeholder="Select task milestone"
                    isRequired
                    options={milestoneOptions}
                    value={milestoneValue}
                    onChange={(e) => {
                        const value = e.target.value as string;
                        logger.log(`Milestone changed to ${value} for node ${nodeId}`);
                        setMilestoneValue(value);

                        // Find and update milestone object
                        const option = milestoneOptions.find(
                            (opt) => opt.value === value
                        )?.obj;
                        if (option) {
                            setValueTyped(`${baseMetadataPath}.milestone`, option, {
                                shouldDirty: true,
                            });
                            handleSelectChange("milestone", option);
                            immediateFlushUpdates();
                        }
                    }}
                />
            )}
        </div>
    );
}
