import React from "react";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { useFormContext, Controller } from "react-hook-form";
import UniTextInput from "@rofodio/ui/uni-text-input"
import UniSkeleton from "@rofodio/ui/uni-skeleton";
import { useGetContacts } from "@/lib/actions/contacts.actions";
import { useStatuses } from "@/lib/actions/status.actions";
import { Switch } from "@heroui/react";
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

const typeOptions = [
    { value: "CLIENT", label: "Client" },
    { value: "PROSPECT", label: "Prospect" },
    { value: "LEAD", label: "Lead" },
];

export default function ChangeType({
    metadata,
    onSave,
    index,
    nodeId,
    nodePath,
}: CommandComponentProps) {
    // Use a stable reference to metadata to prevent unnecessary rerenders
    const stableMetadata = useStableMetadata(metadata);
    const { control, setValue, getValues } = useFormContext();

    // Reference to track if the component has been initialized
    const hasInitializedRef = React.useRef(false);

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

    const skeletonHeight = "56px";

    // Initialize form with existing metadata once
    React.useEffect(() => {
        if (stableMetadata && !hasInitializedRef.current) {
            // Set form values from metadata
            setValueTyped(
                `${baseMetadataPath}.contactId`,
                stableMetadata.contactId || ""
            );
            setValueTyped(`${baseMetadataPath}.type`, stableMetadata.type || "");
            setValueTyped(`${baseMetadataPath}.status`, stableMetadata.status || "");
            setValueTyped(
                `${baseMetadataPath}.active`,
                stableMetadata.active || false
            );

            // Store nodeId in metadata for reference
            if (nodeId) {
                setValueTyped(`${baseMetadataPath}.nodeId`, nodeId, {
                    shouldDirty: true,
                });
            }

            // Mark as initialized
            hasInitializedRef.current = true;

            logger.log(
                "ChangeType: Initialized form with metadata:",
                stableMetadata
            );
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
            logger.log("ChangeType unmounting - flushing updates immediately");
            immediateFlushUpdates();
        };
    }, [immediateFlushUpdates]);

    // Also flush updates when nodeId changes
    React.useEffect(() => {
        if (nodeId) {
            logger.log("ChangeType nodeId changed - flushing updates immediately");
            immediateFlushUpdates();
        }
    }, [nodeId, immediateFlushUpdates]);

    const { data: contactsData } = useGetContacts({ page: 1, limit: 1000 });
    const contactOptions = contactsData?.data.map((contact) => ({
        value: contact._id,
        label: contact.fullName,
    }));

    const { data: statusesData } = useStatuses({ page: 1, limit: 100 });
    const statusOptions = statusesData?.data.map((status) => ({
        value: status.id,
        label: status.name,
    }));

    if (!baseMetadataPath) return null;

    return (
        <div className="space-y-4">
            <Controller
                name={`${baseMetadataPath}.active`}
                control={control}
                render={({ field }) => (
                    <Switch
                        isSelected={field.value}
                        onValueChange={(value) => {
                            field.onChange(value);
                            handleSelectChange("active", value as unknown as string);
                        }}
                    >
                        Active / Archived
                    </Switch>
                )}
            />

            {contactOptions && contactOptions?.length > 0 ? (
                <Controller
                    name={`${baseMetadataPath}.contactId`}
                    control={control}
                    render={({ field }) => (
                        // @ts-ignore
                        <UniTextInput
                            type="select"
                            label="Contact"
                            placeholder="Select contact"
                            options={contactOptions}
                            value={field.value || ""}
                            isRequired
                            onChange={(e) => {
                                field.onChange(e);
                                handleSelectChange("contactId", e.target.value as string);
                            }}
                        />
                    )}
                />
            ) : (
                <UniSkeleton rounded height={skeletonHeight} />
            )}
            <Controller
                name={`${baseMetadataPath}.type`}
                control={control}
                render={({ field }) => (
                    // @ts-ignore
                    <UniTextInput
                        type="select"
                        label="Type"
                        placeholder="Select Type"
                        options={typeOptions}
                        value={field.value || ""}
                        isRequired
                        onChange={(e) => {
                            field.onChange(e);
                            handleSelectChange("type", e.target.value as string);
                        }}
                    />
                )}
            />
            {statusOptions && statusOptions.length > 0 ? (
                <Controller
                    name={`${baseMetadataPath}.status`}
                    control={control}
                    render={({ field }) => (
                        // @ts-ignore
                        <UniTextInput
                            type="select"
                            label="Status"
                            placeholder="Select Status"
                            options={statusOptions}
                            value={field.value || ""}
                            isRequired
                            onChange={(e) => {
                                field.onChange(e);
                                handleSelectChange("status", e.target.value as string);
                            }}
                        />
                    )}
                />
            ) : (
                <UniSkeleton rounded height={skeletonHeight} />
            )}
        </div>
    );
}
