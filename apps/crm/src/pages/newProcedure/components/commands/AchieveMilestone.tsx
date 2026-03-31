import React from "react";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { useFormContext, Controller } from "react-hook-form";
import UniTextInput from "@rofodio/ui/uni-text-input"
import { useMilestones } from "@/lib/actions/milestones.actions";
import { Step } from "@/types/milestone.type";
import { useProFormUpdate } from "@/hooks/useProcedureForm";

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

export default function AchieveMilestone({ metadata, onSave, index, nodeId, nodePath }: CommandComponentProps) {
    const stableMetadata = useStableMetadata(metadata);
    const { control, setValue, getValues } = useFormContext();

    // Reference to track if the component has been initialized
    const hasInitializedRef = React.useRef(false);

    // Generate the metadata path - either use the nodePath with metadata suffix or fall back to old behavior
    const baseMetadataPath = nodePath ? `${nodePath}.metadata` : `actions.${index}.metadata`;

    // Cast setValue and getValues to any type to allow dynamic paths
    const setValueTyped = setValue as any;
    const getValuesTyped = getValues as any;

    const { handleSelectChange, immediateFlushUpdates } = useProFormUpdate({
        index,
        stableMetadata,
        onSave,
        setValue: setValueTyped,
        getValues: getValuesTyped,
        basePath: baseMetadataPath,
    });

    // State for UI values
    const [milestoneValue, setMilestoneValue] = React.useState("");
    const [stepValue, setStepValue] = React.useState("");
    const [stepOptions, setStepOptions] = React.useState<{ label: string; value: string; obj: Step }[]>([]);

    // Fetch milestones
    const { data: milestonesData } = useMilestones({ limit: 100 });
    const milestoneOptions = React.useMemo(() => {
        return (
            milestonesData?.data.map((milestone) => ({
                value: milestone._id,
                label: milestone.name,
                obj: milestone,
            })) || []
        );
    }, [milestonesData?.data]);

    // Initialize from metadata (runs when node changes)
    React.useEffect(() => {
        // Reset initialization flag when node changes
        hasInitializedRef.current = false;

        if (!stableMetadata) return;

        // Extract values from metadata
        const milestoneId = stableMetadata.milestone as string;
        const stepId = stableMetadata.stepId as string;
        const milestone = stableMetadata.milestoneObject || stableMetadata.milestone as any;
        const step = stableMetadata.step as any;

        console.log("Initializing AchieveMilestone with metadata:", {
            milestoneId,
            stepId,
            milestone: milestone?._id || milestone,
            step: step?.id || step
        });

        // Initialize milestone value
        if (typeof milestoneId === 'string' && milestoneId) {
            setMilestoneValue(milestoneId);

            // Ensure the milestone value is set correctly in the form
            setValueTyped(`${baseMetadataPath}.milestone`, milestoneId, { shouldDirty: true });

            // Find the milestone object from options if available
            if (milestoneOptions.length > 0) {
                const milestoneObj = milestoneOptions.find(opt => opt.value === milestoneId)?.obj;
                if (milestoneObj) {
                    // Store the milestone object
                    setValueTyped(`${baseMetadataPath}.milestoneObject`, milestoneObj, { shouldDirty: true });

                    // Setup step options from milestone
                    if (milestoneObj.steps?.length > 0) {
                        const newStepOptions = milestoneObj.steps.map((s: Step) => ({
                            value: s.id!,
                            label: s.label,
                            obj: s,
                        }));
                        setStepOptions(newStepOptions);
                    }
                }
            }
        } else if (milestone?._id) {
            // If we have a milestone object but no ID string
            setMilestoneValue(milestone._id);
            setValueTyped(`${baseMetadataPath}.milestone`, milestone._id, { shouldDirty: true });
            setValueTyped(`${baseMetadataPath}.milestoneObject`, milestone, { shouldDirty: true });

            // Setup step options from milestone
            if (milestone.steps?.length > 0) {
                const newStepOptions = milestone.steps.map((s: Step) => ({
                    value: s.id!,
                    label: s.label,
                    obj: s,
                }));
                setStepOptions(newStepOptions);
            }
        }

        // Initialize step value
        if (stepId) {
            setStepValue(stepId);
            setValueTyped(`${baseMetadataPath}.stepId`, stepId, { shouldDirty: true });
        } else if (step?.id) {
            setStepValue(step.id);
            setValueTyped(`${baseMetadataPath}.stepId`, step.id, { shouldDirty: true });
            setValueTyped(`${baseMetadataPath}.step`, step, { shouldDirty: true });
        }

        // Store nodeId
        if (nodeId) {
            setValueTyped(`${baseMetadataPath}.nodeId`, nodeId, { shouldDirty: true });
        }

        // Mark as initialized
        hasInitializedRef.current = true;
    }, [stableMetadata, setValueTyped, baseMetadataPath, nodeId, milestoneOptions]);

    // Update step options when milestone changes
    React.useEffect(() => {
        if (!milestoneValue || !milestoneOptions.length) return;

        const selectedMilestone = milestoneOptions.find((opt) => opt.value === milestoneValue)?.obj;
        if (!selectedMilestone?.steps) return;

        const newStepOptions = selectedMilestone.steps.map((step: Step) => ({
            value: step.id!,
            label: step.label,
            obj: step,
        }));

        setStepOptions(newStepOptions);

        // Preserve step selection if it exists in new options
        if (stepValue) {
            const stepExists = newStepOptions.some((opt) => opt.value === stepValue);
            if (!stepExists) {
                setStepValue("");
            }
        }
    }, [milestoneValue, milestoneOptions]);

    // Ensure pending updates are flushed when component unmounts
    React.useEffect(() => {
        return () => {
            immediateFlushUpdates();
        };
    }, [immediateFlushUpdates]);

    if (!baseMetadataPath) return null;

    return (
        <div className="space-y-4">
            <Controller
                name={`${baseMetadataPath}.milestone`}
                control={control}
                render={({ field }) => (
                    <UniTextInput
                        type="select"
                        label="Milestone"
                        placeholder="Select milestone"
                        options={milestoneOptions}
                        value={milestoneValue}
                        onChange={(e) => {
                            const value = e.target.value as string;
                            setMilestoneValue(value);
                            field.onChange(value);

                            // Find and save milestone object
                            const milestone = milestoneOptions.find((opt) => opt.value === value)?.obj;
                            if (milestone) {
                                // Set the milestone ID as the value for the select input
                                setValueTyped(`${baseMetadataPath}.milestone`, value, { shouldDirty: true });

                                // Store the milestone object in a different field to avoid conflicts with the select input
                                setValueTyped(`${baseMetadataPath}.milestoneObject`, milestone, { shouldDirty: true });

                                // Update both values in the metadata
                                handleSelectChange("milestone", value);
                                handleSelectChange("milestoneObject", milestone);

                                // Clear step when milestone changes
                                setStepValue("");
                                setValueTyped(`${baseMetadataPath}.stepId`, "", { shouldDirty: true });
                                setValueTyped(`${baseMetadataPath}.step`, null, { shouldDirty: true });
                                handleSelectChange("stepId", "");
                                handleSelectChange("step", null);

                                immediateFlushUpdates();
                            }
                        }}
                        isRequired
                    />
                )}
            />

            {stepOptions.length > 0 && (
                <Controller
                    name={`${baseMetadataPath}.stepId`}
                    control={control}
                    render={({ field }) => (
                        <UniTextInput
                            type="select"
                            label="Step"
                            placeholder="Select step"
                            options={stepOptions}
                            value={stepValue}
                            onChange={(e) => {
                                const value = e.target.value as string;
                                setStepValue(value);
                                field.onChange(value);

                                // Find and save step object
                                const step = stepOptions.find((opt) => opt.value === value)?.obj;
                                if (step) {
                                    setValueTyped(`${baseMetadataPath}.stepId`, value, { shouldDirty: true });
                                    setValueTyped(`${baseMetadataPath}.step`, step, { shouldDirty: true });
                                    handleSelectChange("stepId", value);
                                    handleSelectChange("step", step);
                                    immediateFlushUpdates();
                                }
                            }}
                            isRequired
                        />
                    )}
                />
            )}
        </div>
    );
}
