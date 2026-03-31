import React from "react";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { useFormContext, Controller } from "react-hook-form";
import UniTextInput from "@rofodio/ui/uni-text-input"
import { useMilestones } from "@/lib/actions/milestones.actions";
import { useProFormUpdate } from "@/hooks/useProcedureForm";
import { logger } from "@/utils/logger";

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

export default function AddRemoveMilestone({ metadata, onSave, index, nodeId, nodePath }: CommandComponentProps) {
    const stableMetadata = useStableMetadata(metadata);
    const { control, setValue, getValues } = useFormContext();

    // Reference to track if the component has been initialized
    const hasInitializedRef = React.useRef(false);

    // Generate the metadata path - either use the nodePath with metadata suffix or fall back to old behavior
    const baseMetadataPath = nodePath ? `${nodePath}.metadata` : `actions.${index}.metadata`;

    // Cast setValue and getValues to any type to allow dynamic paths
    const setValueTyped = setValue as any;
    const getValuesTyped = getValues as any;

    // Use the helper hook for form updates
    const { handleSelectChange, immediateFlushUpdates } = useProFormUpdate({
        index,
        stableMetadata,
        onSave,
        setValue: setValueTyped,
        getValues: getValuesTyped,
        basePath: baseMetadataPath,
    });

    // Node-specific state for milestone selection
    const [milestoneValue, setMilestoneValue] = React.useState("");

    // Fetch milestones data
    const { data: milestonesData } = useMilestones({ page: 1, limit: 100 });
    const milestoneOptions = React.useMemo(() => {
        return (
            milestonesData?.data.map((milestone) => ({
                value: milestone._id,
                label: milestone.name,
                obj: milestone,
            })) || []
        );
    }, [milestonesData?.data]);

    // Initialize component with metadata (only once per node)
    React.useEffect(() => {
        if (!stableMetadata || hasInitializedRef.current) return;

        logger.log(`Initializing AddRemoveMilestone for node ${nodeId} with metadata:`, stableMetadata);

        // Clear milestone value first to avoid state sharing between nodes
        setMilestoneValue("");

        // Set milestone value if exists in metadata
        const milestone = stableMetadata.milestone as Milestone | undefined;
        if (milestone && milestone._id) {
            logger.log(`Setting milestone ${milestone._id} for node ${nodeId}`);
            setMilestoneValue(milestone._id);

            // Store both the ID and object in the form values
            setValueTyped(`${baseMetadataPath}.milestone`, milestone._id, { shouldDirty: true });
            setValueTyped(`${baseMetadataPath}.milestone`, milestone, { shouldDirty: true });
        }

        // Store nodeId in metadata for reference
        setValueTyped(`${baseMetadataPath}.nodeId`, nodeId || "", { shouldDirty: true });

        // Mark as initialized
        hasInitializedRef.current = true;
    }, [stableMetadata, setValueTyped, baseMetadataPath, nodeId]);

    // Reset initialization flag and flush updates when component unmounts or node changes
    React.useEffect(() => {
        return () => {
            logger.log(`Cleaning up AddRemoveMilestone node ${nodeId}`);
            hasInitializedRef.current = false;
            immediateFlushUpdates();
        };
    }, [nodeId, immediateFlushUpdates]);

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
                        options={milestoneOptions || []}
                        value={milestoneValue}
                        onChange={(e) => {
                            const value = e.target.value as string;
                            logger.log(`Milestone changed to ${value} for node ${nodeId}`);

                            // Update local state
                            setMilestoneValue(value);
                            field.onChange(value);

                            // Find and save milestone object
                            const milestone = milestoneOptions.find((opt) => opt.value === value)?.obj;
                            if (milestone) {
                                // Store both the ID and the complete object
                                setValueTyped(`${baseMetadataPath}.milestone`, value, { shouldDirty: true });
                                setValueTyped(`${baseMetadataPath}.milestone`, milestone, { shouldDirty: true });

                                // Use update handlers for immediate persistence
                                handleSelectChange("milestone", value);
                                handleSelectChange("milestone", milestone);

                                // Force immediate update
                                immediateFlushUpdates();
                            }
                        }}
                        isRequired
                    />
                )}
            />
        </div>
    );
}
