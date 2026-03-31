import React, { useRef, useEffect } from "react";
import { COMMAND_CONFIGS, CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { useFormContext } from "react-hook-form";
import { type ProcedureSchema } from "@/lib/schemas/procedure.schema";
import { flowManager } from "@/utils/flowManager";
import { useProFormUpdate } from "@/hooks/useProcedureForm";

export default function BaseCommand({
    command,
    metadata,
    onSave,
    children,
    index,
    nodeId,
    nodePath,
}: CommandComponentProps) {
    const config = COMMAND_CONFIGS[command];
    const wrapperRef = useRef<HTMLDivElement>(null);
    const { watch, setValue, getValues } = useFormContext<ProcedureSchema>();

    // Reference to track if the component has been initialized
    const hasInitializedRef = useRef(false);

    // Generate the metadata path - either use the nodePath with metadata suffix or fall back to old behavior
    const baseMetadataPath = nodePath ? `${nodePath}.metadata` : `actions.${index}.metadata`;

    // Cast setValue and getValues to any type to allow dynamic paths
    const setValueTyped = setValue as any;
    const getValuesTyped = getValues as any;

    // Use the same helper hook that CreateTask and CreateJob use
    const { immediateFlushUpdates } = useProFormUpdate({
        index,
        stableMetadata: metadata,
        onSave,
        setValue: setValueTyped,
        getValues: getValuesTyped,
        basePath: baseMetadataPath,
    });

    // Watch for form changes and update parent
    useEffect(() => {
        if (!baseMetadataPath) return;

        const subscription = watch((formValues) => {
            // Get the metadata using the dynamic path
            let actionMetadata: Record<string, unknown> = {};

            if (nodePath) {
                // New approach: get metadata from nodePath
                const nodeParts = nodePath.split(".");
                let currentObj = formValues as any;

                for (const part of nodeParts) {
                    if (!currentObj[part]) return;
                    currentObj = currentObj[part];
                }

                if (currentObj.metadata) {
                    actionMetadata = currentObj.metadata;
                } else {
                    return;
                }
            } else if (typeof index === "number") {
                // Old approach: get metadata from actions[index]
                if (!formValues?.actions?.[index]?.metadata) return;
                actionMetadata = formValues.actions[index].metadata;
            } else {
                return;
            }

            const newMetadata: Record<string, unknown> = {};
            let hasChanges = false;

            config.fields.forEach((field) => {
                const fieldName = field.name;
                if (!fieldName) return;

                const value = actionMetadata[fieldName];
                const currentValue = metadata?.[fieldName];

                // Only include non-empty values in metadata
                if (value !== undefined && value !== "") {
                    newMetadata[fieldName] = value;
                    // Check if value is different from current metadata
                    if (currentValue !== value) {
                        hasChanges = true;
                    }
                } else if (currentValue !== undefined) {
                    // Field was cleared
                    hasChanges = true;
                }
            });

            if (hasChanges) {
                // Update the form state through onSave callback
                onSave(newMetadata);

                // Find the corresponding node in flowManager and update its metadata
                if (nodeId) {
                    flowManager.updateNodeMetadata(nodeId, newMetadata);
                } else if (typeof index === "number") {
                    const action = formValues.actions?.[index];
                    if (action) {
                        const node = flowManager.getNodes().find((n) => n.type === action.command);
                        if (node) {
                            flowManager.updateNodeMetadata(node.id, newMetadata);
                        }
                    }
                }
            }
        });

        return () => subscription.unsubscribe();
    }, [watch, command, onSave, metadata, config.fields, index, nodeId, nodePath, baseMetadataPath]);

    // Initialize form with existing metadata once
    useEffect(() => {
        if (!baseMetadataPath || hasInitializedRef.current) return;

        // Store nodeId in metadata for reference
        if (nodeId) {
            setValueTyped(`${baseMetadataPath}.nodeId`, nodeId, { shouldDirty: true });
        }

        config.fields.forEach((field) => {
            const fieldName = field.name;
            if (!fieldName) return;

            const existingValue = metadata?.[fieldName];
            if (existingValue !== undefined) {
                setValueTyped(`${baseMetadataPath}.${fieldName}`, existingValue, { shouldDirty: true });
            }
        });

        // Mark as initialized
        hasInitializedRef.current = true;

        // logger.log(`BaseCommand: Initialized form for ${command} with metadata:`, metadata);
    }, [command, config.fields, metadata, setValueTyped, nodeId, baseMetadataPath]);

    // Reset initialization flag if node changes
    useEffect(() => {
        return () => {
            hasInitializedRef.current = false;
        };
    }, [nodeId]);

    // Ensure pending updates are flushed when component unmounts
    useEffect(() => {
        return () => {
            // logger.log(`BaseCommand: ${command} unmounting - flushing updates immediately`);
            immediateFlushUpdates();
        };
    }, [immediateFlushUpdates, command]);

    // Also flush updates when nodeId changes
    useEffect(() => {
        if (nodeId) {
            // logger.log(`BaseCommand: ${command} nodeId changed - flushing updates immediately`);
            immediateFlushUpdates();
        }
    }, [nodeId, immediateFlushUpdates, command]);

    const handleInputClick = (e: React.MouseEvent) => {
        e.stopPropagation();
    };

    if (!baseMetadataPath) return null;

    return (
        <div
            className={`group relative space-y-4 rounded-lg pt-4 transition-all`}
            ref={wrapperRef}
            onClick={handleInputClick}>
            <div className="pl-2 space-y-4">{children}</div>
        </div>
    );
}
