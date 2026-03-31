import React from "react";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { useFormContext, Controller } from "react-hook-form";
import UniTextInput from "@rofodio/ui/uni-text-input";
import InputWithParams from "@/components/client/Inputs/InputWithParams";
import { convertToCalendarDateTime } from "@/utils/date";
import UniDateTimePicker from "@rofodio/ui/uni-data-input";
import { useProFormUpdate } from "@/hooks/useProcedureForm";
import { logger } from "@/utils/logger";
import { useUserStore } from "@/lib/stores/useUserStore";
import { WorkspaceEmail } from "@/types/user.type";
import { fromUtcToLocalString, toUtcIso } from "@/utils";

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

export default function SendEmail({ metadata, onSave, index, nodeId, nodePath }: CommandComponentProps) {
    const { user } = useUserStore(state => state);
    // Use a stable reference to metadata to prevent unnecessary rerenders
    const stableMetadata = useStableMetadata(metadata);
    const { control, watch, setValue, getValues, formState: { errors } } = useFormContext();
    logger.log("SendEmail: errors:", errors);

    // Reference to track if the component has been initialized for this specific nodeId
    const initializedNodesRef = React.useRef<Set<string>>(new Set());

    // Track if we're currently switching nodes to prevent data loss
    const isSwitchingNodesRef = React.useRef(false);

    // Keep track of the previous nodeId to detect changes
    const prevNodeIdRef = React.useRef<string | undefined>(nodeId);

    // Generate the metadata path - either use the nodePath with metadata suffix or fall back to old behavior
    const baseMetadataPath = nodePath ? `${nodePath}.metadata` : `actions.${index}.metadata`;

    // Cast setValue and getValues to any type to allow dynamic paths
    const setValueTyped = setValue as any;
    const getValuesTyped = getValues as any;

    // Use the helper hook for form updates
    const { handleInputChange, handleSelectChange, immediateFlushUpdates } = useProFormUpdate({
        index,
        stableMetadata,
        onSave,
        setValue: setValueTyped,
        getValues: getValuesTyped,
        basePath: baseMetadataPath,
    });

    // Handle node switching - save current values before switching
    React.useEffect(() => {
        // If nodeId changed, we're switching nodes
        if (nodeId && prevNodeIdRef.current && nodeId !== prevNodeIdRef.current) {
            logger.log(`SendEmail: Switching from node ${prevNodeIdRef.current} to ${nodeId}`);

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
            logger.log(`SendEmail: Initializing node ${nodeId} with metadata:`, stableMetadata);

            // Find default email from workspace if available
            const defaultEmail = user?.workspaceData?.emails?.find((email: WorkspaceEmail) => email.isDefault)?.email || "";

            setValueTyped(`${baseMetadataPath}.to`, stableMetadata.to || "");
            setValueTyped(`${baseMetadataPath}.subject`, stableMetadata.subject || "");
            setValueTyped(`${baseMetadataPath}.html`, stableMetadata.html || "");
            setValueTyped(`${baseMetadataPath}.time`, fromUtcToLocalString(stableMetadata.time as string) || "");
            setValueTyped(`${baseMetadataPath}.from`, stableMetadata.from || defaultEmail);

            // Store nodeId in metadata for reference
            if (nodeId) {
                setValueTyped(`${baseMetadataPath}.nodeId`, nodeId, {
                    shouldDirty: true,
                });
            }

            // Mark this node as initialized
            initializedNodesRef.current.add(nodeId);

            logger.log("SendEmail: Initialized form with metadata:", stableMetadata);
        }
    }, [stableMetadata, setValueTyped, baseMetadataPath, nodeId, user?.workspaceData?.emails]);

    // Ensure pending updates are flushed when component unmounts
    React.useEffect(() => {
        return () => {
            if (!isSwitchingNodesRef.current) {
                logger.log("SendEmail unmounting - flushing updates immediately");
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

    return (
        <div className="space-y-4" data-node-id={nodeId}>
            {/* To field with params */}
            <Controller
                name={`${baseMetadataPath}.to`}
                control={control}
                render={({ field }) => (
                    <MemoizedInputWithParams
                        type="text"
                        label="To"
                        placeholder="Enter recipient email"
                        isRequired
                        value={field.value || ""}
                        onChange={(value) => {
                            if (!isSwitchingNodesRef.current) {
                                handleInputChange("to", value);
                            }
                        }}
                    />
                )}
            />

            {/* Subject field with params */}
            <Controller
                name={`${baseMetadataPath}.subject`}
                control={control}
                render={({ field }) => (
                    <MemoizedInputWithParams
                        type="text"
                        label="Subject"
                        placeholder="Enter email subject"
                        isRequired
                        value={field.value || ""}
                        onChange={(value) => {
                            if (!isSwitchingNodesRef.current) {
                                handleInputChange("subject", value);
                            }
                        }}
                    />
                )}
            />

            {/* From dropdown with workspace emails */}
            <Controller
                name={`${baseMetadataPath}.from`}
                control={control}
                render={({ field }) => {
                    // Create options from workspace emails
                    const emailOptions = user?.workspaceData?.emails?.map((email: WorkspaceEmail) => ({
                        value: email.email,
                        label: email.email + (email.isDefault ? ' (Default)' : '')
                    })) || [];

                    return (
                        // @ts-ignore
                        <UniTextInput
                            type="select"
                            label="From"
                            placeholder="Select sender email"
                            options={emailOptions}
                            value={field.value || ""}
                            onChange={(e) => {
                                if (!isSwitchingNodesRef.current) {
                                    field.onChange(e);
                                    handleSelectChange("from", e.target.value);
                                }
                            }}
                            name={`${baseMetadataPath}.from`}
                            isDisabled={isSwitchingNodesRef.current}
                            isRequired
                        />
                    );
                }}
            />

            {/* Content field with params */}
            <Controller
                name={`${baseMetadataPath}.html`}
                control={control}
                render={() => (
                    <MemoizedInputWithParams
                        type="editor"
                        label="Content"
                        placeholder="Enter content"
                        isRequired
                        value={watch(`${baseMetadataPath}.html`) || ""}
                        onChange={(value) => {
                            if (!isSwitchingNodesRef.current) {
                                handleInputChange("html", value);
                            }
                        }}
                    />
                )}
            />

            {/* Time field with params */}
            <Controller
                name={`${baseMetadataPath}.time`}
                control={control}
                render={({ field }) => (
                    <UniDateTimePicker
                        label="Schedule Time (Optional)"
                        mode="datetime"
                        labelPlacement="inside"
                        value={field.value ? convertToCalendarDateTime(field.value) : undefined}
                        onChange={(value) => {
                            if (!isSwitchingNodesRef.current) {
                                handleInputChange("time", toUtcIso(value?.toString() as string) || "");
                            }
                        }}
                        isDisabled={isSwitchingNodesRef.current}
                    />
                )}
            />
        </div>
    );
}
