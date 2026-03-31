import React from "react";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { useFormContext, Controller } from "react-hook-form";
import UniTextInput from "@rofodio/ui/uni-text-input"
import { useProcedure } from "@/contexts/ProcedureContext";
import { useTags } from "@/lib/actions/tags.actions";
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

export default function AddRemoveTag({
  metadata,
  onSave,
  index,
  nodeId,
  nodePath,
}: CommandComponentProps) {
  // Use a stable reference to metadata to prevent unnecessary rerenders
  const stableMetadata = useStableMetadata(metadata);
  const { control, setValue, getValues } = useFormContext();
  const { setLastFocusedInput } = useProcedure();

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

  // Fetch tags using the tags action hook
  const { data: tagsData, isPending } = useTags({
    limit: 100,
  });

  // Convert tags data to options format
  const tagOptions = React.useMemo(() => {
    if (!tagsData?.data) return [];
    return tagsData.data.map((tag) => ({
      value: tag.id,
      label: tag.name,
    }));
  }, [tagsData]);

  const handleFocus = React.useCallback(
    (e: React.FocusEvent<Element>) => {
      if (
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        return;
      }

      logger.log("Focus event triggered");
      logger.log("Target:", e.target);
      logger.log("Target name:", e.target.name);

      // Ensure the input has the correct name attribute for action identification
      if (!e.target.name) {
        console.warn("Input missing name attribute");
        return;
      }
      setLastFocusedInput(e.target);
    },
    [setLastFocusedInput]
  );

  // Initialize form with existing metadata once
  React.useEffect(() => {
    if (stableMetadata && !hasInitializedRef.current) {
      const metadataTags = stableMetadata.tags;
      // Convert tag names to array if they're not already
      const tagValues = Array.isArray(metadataTags)
        ? metadataTags
        : typeof metadataTags === "string"
          ? metadataTags.split(",").filter(Boolean)
          : [];

      // Set the tags value
      setValueTyped(`${baseMetadataPath}.tags`, tagValues);

      // Store nodeId in metadata for reference
      if (nodeId) {
        setValueTyped(`${baseMetadataPath}.nodeId`, nodeId, {
          shouldDirty: true,
        });
      }

      // Mark as initialized
      hasInitializedRef.current = true;

      logger.log(
        "AddRemoveTag: Initialized form with metadata:",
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
      logger.log("AddRemoveTag unmounting - flushing updates immediately");
      immediateFlushUpdates();
    };
  }, [immediateFlushUpdates]);

  // Also flush updates when nodeId changes
  React.useEffect(() => {
    if (nodeId) {
      logger.log("AddRemoveTag nodeId changed - flushing updates immediately");
      immediateFlushUpdates();
    }
  }, [nodeId, immediateFlushUpdates]);

  if (!baseMetadataPath) return null;

  return (
    <div className="space-y-4">
      <Controller
        name={`${baseMetadataPath}.tags`}
        control={control}
        render={({ field }) => (
          <UniTextInput
            type="select"
            label="Tags"
            placeholder="Select tags"
            multiple
            options={tagOptions}
            {...field}
            value={field.value || []}
            name={`${baseMetadataPath}.tags`}
            onFocus={handleFocus}
            isDisabled={isPending} // Disable while loading
            isRequired
            onChange={(e) => {
              field.onChange(e);
              handleSelectChange("tags", e.target.value);
            }}
          />
        )}
      />
    </div>
  );
}
