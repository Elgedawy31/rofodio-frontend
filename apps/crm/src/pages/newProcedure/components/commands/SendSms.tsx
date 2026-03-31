import React from "react";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { useFormContext, Controller } from "react-hook-form";
import InputWithParams from "@/components/client/Inputs/InputWithParams";
import { useProFormUpdate } from "@/hooks/useProcedureForm";
import UniDateTimePicker from "@rofodio/ui/uni-data-input";
import { convertToCalendarDateTime } from "@/utils/date";
import { logger } from "@/utils/logger";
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

export default function SendSms({ metadata, onSave, index, nodeId, nodePath }: CommandComponentProps) {
    // Use a stable reference to metadata to prevent unnecessary rerenders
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
    const { handleInputChange, immediateFlushUpdates } = useProFormUpdate({
        index,
        stableMetadata,
        onSave,
        setValue: setValueTyped,
        getValues: getValuesTyped,
        basePath: baseMetadataPath,
    });

    // Initialize form with existing metadata once
    React.useEffect(() => {
        if (stableMetadata && !hasInitializedRef.current) {
            setValueTyped(`${baseMetadataPath}.to`, stableMetadata.to || "");
            setValueTyped(`${baseMetadataPath}.content`, stableMetadata.content || "");
            setValueTyped(`${baseMetadataPath}.time`, fromUtcToLocalString(stableMetadata.time as string) || "");

            // Store nodeId in metadata for reference
            if (nodeId) {
                setValueTyped(`${baseMetadataPath}.nodeId`, nodeId, { shouldDirty: true });
            }

            // Mark as initialized
            hasInitializedRef.current = true;

            logger.log("SendSms: Initialized form with metadata:", stableMetadata);
        }
    }, [stableMetadata, setValueTyped, baseMetadataPath, nodeId]);

    // Reset initialization flag if node changes
    React.useEffect(() => {
        return () => {
            hasInitializedRef.current = false;
        };
    }, [nodeId]);

    // Ensure pending updates are flushed when component unmounts
    React.useEffect(() => {
        return () => {
            logger.log("SendSms unmounting - flushing updates immediately");
            immediateFlushUpdates();
        };
    }, [immediateFlushUpdates]);

    // Also flush updates when nodeId changes
    React.useEffect(() => {
        if (nodeId) {
            logger.log("SendSms nodeId changed - flushing updates immediately");
            immediateFlushUpdates();
        }
    }, [nodeId, immediateFlushUpdates]);

    if (!baseMetadataPath) return null;

    return (
        <div className="space-y-4">
            <div className="grid gap-4">
                <Controller
                    name={`${baseMetadataPath}.to`}
                    control={control}
                    render={({ field }) => (
                        <MemoizedInputWithParams
                            type="tel"
                            label="To"
                            placeholder="Enter recipient phone"
                            isRequired
                            value={field.value || ""}
                            onChange={(value) => handleInputChange("to", value)}
                        />
                    )}
                />
                <Controller
                    name={`${baseMetadataPath}.time`}
                    control={control}
                    render={({ field }) => (
                        <UniDateTimePicker
                            label="Schedule Time (Optional)"
                            mode="datetime"
                            labelPlacement="inside"
                            value={field.value ? convertToCalendarDateTime(field.value) : undefined}
                            onChange={(value) => handleInputChange("time", toUtcIso(value?.toString() as string) || "")}
                        />
                    )}
                />
            </div>

            <Controller
                name={`${baseMetadataPath}.content`}
                control={control}
                render={({ field }) => (
                    <MemoizedInputWithParams
                        type="textarea"
                        label="Message Content"
                        placeholder="Enter SMS content"
                        isRequired
                        minRows={3}
                        value={field.value || ""}
                        onChange={(value) => handleInputChange("content", value)}
                    />
                )}
            />
        </div>
    );
}
