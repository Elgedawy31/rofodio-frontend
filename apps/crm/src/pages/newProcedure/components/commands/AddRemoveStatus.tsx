import React from "react";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { useFormContext, Controller } from "react-hook-form";
import UniTextInput from "@rofodio/ui/uni-text-input"
import { useStatuses } from "@/lib/actions/status.actions";
import { useProFormUpdate } from "@/hooks/useProcedureForm";
import { logger } from "@/utils/logger";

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

export default function AddRemoveStatus({
    metadata,
    onSave,
    index,
    nodeId,
    nodePath,
}: CommandComponentProps) {
    // Use a stable reference to metadata to prevent unnecessary rerenders
    const stableMetadata = useStableMetadata(metadata);
    const { control, setValue, getValues } = useFormContext();

    // Reference to track if the component has been initialized for this specific nodeId
    const initializedNodesRef = React.useRef<Set<string>>(new Set());

    // Track if we're currently switching nodes to prevent data loss
    const isSwitchingNodesRef = React.useRef(false);

    // Keep track of the previous nodeId to detect changes
    const prevNodeIdRef = React.useRef<string | undefined>(nodeId);

    // Generate the metadata path - either use the nodePath with metadata suffix or fall back to old behavior
    const baseMetadataPath = nodePath
        ? `${nodePath}.metadata`
        : `actions.${index}.metadata`;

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

    // Fetch statuses using the statuses action hook
    const { data: statusesData, isPending } = useStatuses({
        limit: 100,
    });

    // Convert statuses data to options format
    const statusOptions = React.useMemo(() => {
        if (!statusesData?.data) return [];
        return statusesData.data.map((status) => ({
            value: status.id,
            label: status.name,
        }));
    }, [statusesData]);

    // Handle node switching - save current values before switching
    React.useEffect(() => {
        // If nodeId changed, we're switching nodes
        if (nodeId && prevNodeIdRef.current && nodeId !== prevNodeIdRef.current) {
            logger.log(`AddRemoveStatus: Switching from node ${prevNodeIdRef.current} to ${nodeId}`);

            // Mark that we're switching nodes
            isSwitchingNodesRef.current = true;

            // Flush updates for the previous node
            immediateFlushUpdates();

            // Update the previous nodeId ref
            prevNodeIdRef.current = nodeId;

            // After a short delay, mark that we're done switching
            setTimeout(() => {
                isSwitchingNodesRef.current = false;
            }, 100);
        } else if (nodeId && !prevNodeIdRef.current) {
            // First initialization
            prevNodeIdRef.current = nodeId;
        }
    }, [nodeId, immediateFlushUpdates]);

    // Initialize form with existing metadata for this specific node
    React.useEffect(() => {
        // Only initialize if we have metadata and haven't initialized this node yet
        if (stableMetadata && nodeId && !initializedNodesRef.current.has(nodeId) && !isSwitchingNodesRef.current) {
            logger.log(`AddRemoveStatus: Initializing node ${nodeId} with metadata:`, stableMetadata);

            // Get status value from metadata
            const metadataStatus = stableMetadata.status || stableMetadata.statuses;

            // Handle different possible formats of the status value
            let statusValue = "";

            if (Array.isArray(metadataStatus) && metadataStatus.length > 0) {
                // If it's an array, take the first value
                statusValue = metadataStatus[0];
            } else if (typeof metadataStatus === "string") {
                // If it's a string, use it directly
                statusValue = metadataStatus;
            }

            // Set the status value
            setValueTyped(`${baseMetadataPath}.status`, statusValue);

            // Store nodeId in metadata for reference
            if (nodeId) {
                setValueTyped(`${baseMetadataPath}.nodeId`, nodeId, {
                    shouldDirty: true,
                });
            }

            // Mark this node as initialized
            initializedNodesRef.current.add(nodeId);
        }
    }, [stableMetadata, setValueTyped, baseMetadataPath, nodeId]);

    // Ensure pending updates are flushed when component unmounts
    React.useEffect(() => {
        return () => {
            if (!isSwitchingNodesRef.current) {
                logger.log("AddRemoveStatus unmounting - flushing updates immediately");
                immediateFlushUpdates();
            }
        };
    }, [immediateFlushUpdates]);

    // Make the immediateFlushUpdates method available to external components
    React.useImperativeHandle(
        (nodePath as any)?.ref,
        () => ({
            immediateFlushUpdates
        }),
        [immediateFlushUpdates]
    );

    if (!baseMetadataPath) return null;

    return (
        <div className="space-y-4" data-node-id={nodeId}>
            <Controller
                name={`${baseMetadataPath}.status`}
                control={control}
                render={({ field }) => (
                    <UniTextInput
                        type="select"
                        label="Statuses"
                        placeholder="Select statuses"
                        options={statusOptions}
                        {...field}
                        value={field.value || ""}
                        name={`${baseMetadataPath}.status`}
                        isDisabled={isPending || isSwitchingNodesRef.current} // Disable while loading or switching
                        isRequired
                        onChange={(e) => {
                            if (!isSwitchingNodesRef.current) {
                                field.onChange(e);
                                handleSelectChange("status", e.target.value);
                            }
                        }}
                    />
                )}
            />
        </div>
    );
}
