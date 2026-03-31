import React from "react";
import { Select, SelectItem } from "@heroui/react";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { Controller, useFormContext } from "react-hook-form";
import { type ProcedureSchema } from "@/lib/schemas/procedure.schema";
import { useProFormUpdate } from "@/hooks/useProcedureForm";
import { Checkbox } from "@heroui/react";
import InputWithParams from "@/components/client/Inputs/InputWithParams";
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

// Memoized input component to prevent unnecessary rerenders
const MemoizedInputWithParams = React.memo(InputWithParams);

function SetTimerContent({
  metadata,
  onSave,
  index,
  nodeId,
  nodePath,
}: CommandComponentProps) {
  // Use a stable reference to metadata to prevent unnecessary rerenders
  const stableMetadata = useStableMetadata(metadata);
  const { setValue, getValues, control } = useFormContext<ProcedureSchema>();

  // Reference to track if the component has been initialized
  const hasInitializedRef = React.useRef(false);

  // Generate the metadata path - either use the nodePath with metadata suffix or fall back to old behavior
  const baseMetadataPath = nodePath
    ? `${nodePath}.metadata`
    : `actions.${index}.metadata`;

  // Cast setValue and getValues to any type to allow dynamic paths
  const setValueTyped = setValue as any;
  const getValuesTyped = getValues as any;

  // Get current form values directly to avoid stale values
  const { handleInputChange, handleSelectChange, immediateFlushUpdates } =
    useProFormUpdate({
      index,
      stableMetadata,
      onSave,
      setValue: setValueTyped,
      getValues: getValuesTyped,
      basePath: baseMetadataPath,
    });

  // Node-specific state with proper typing
  const [minutes, setMinutes] = React.useState<number>(0);
  const [hours, setHours] = React.useState<number>(0);
  const [days, setDays] = React.useState<number>(1);
  const [weeks, setWeeks] = React.useState<number>(0);
  const [months, setMonths] = React.useState<number>(0);
  const [years, setYears] = React.useState<number>(0);
  const [negativeTimer, setNegativeTimer] = React.useState<boolean>(false);
  const [relativeTo, setRelativeTo] = React.useState<string>("");

  // Initialize or reset values when node changes
  React.useEffect(() => {
    // Always reset state when nodeId changes, even if we've seen this node before
    hasInitializedRef.current = false;

    // If no metadata or nodeId, don't proceed
    if (!stableMetadata || !nodeId) return;

    logger.log(
      `Initializing SetTimer for node ${nodeId} with metadata:`,
      stableMetadata
    );

    // Set default values first (important for new nodes)
    setMinutes(0);
    setHours(0);
    setDays(1);
    setWeeks(0);
    setMonths(0);
    setYears(0);
    setNegativeTimer(false);
    setRelativeTo("");

    // Also reset form values to default (important for empty nodes)
    setValueTyped(`${baseMetadataPath}.minutes`, 0, { shouldDirty: true });
    setValueTyped(`${baseMetadataPath}.hours`, 0, { shouldDirty: true });
    setValueTyped(`${baseMetadataPath}.days`, 1, { shouldDirty: true });
    setValueTyped(`${baseMetadataPath}.weeks`, 0, { shouldDirty: true });
    setValueTyped(`${baseMetadataPath}.months`, 0, { shouldDirty: true });
    setValueTyped(`${baseMetadataPath}.years`, 0, { shouldDirty: true });
    setValueTyped(`${baseMetadataPath}.negativeTimer`, false, {
      shouldDirty: true,
    });
    setValueTyped(`${baseMetadataPath}.relativeTo`, "", { shouldDirty: true });

    // Set values from metadata if they exist
    if (
      stableMetadata.minutes !== undefined &&
      stableMetadata.minutes !== null
    ) {
      const value = Number(stableMetadata.minutes);
      setMinutes(value);
      setValueTyped(`${baseMetadataPath}.minutes`, value, {
        shouldDirty: true,
      });
    }

    if (stableMetadata.hours !== undefined && stableMetadata.hours !== null) {
      const value = Number(stableMetadata.hours);
      setHours(value);
      setValueTyped(`${baseMetadataPath}.hours`, value, { shouldDirty: true });
    }

    if (stableMetadata.days !== undefined && stableMetadata.days !== null) {
      const value = Number(stableMetadata.days);
      setDays(value);
      setValueTyped(`${baseMetadataPath}.days`, value, { shouldDirty: true });
    }

    if (stableMetadata.weeks !== undefined && stableMetadata.weeks !== null) {
      const value = Number(stableMetadata.weeks);
      setWeeks(value);
      setValueTyped(`${baseMetadataPath}.weeks`, value, { shouldDirty: true });
    }

    if (stableMetadata.months !== undefined && stableMetadata.months !== null) {
      const value = Number(stableMetadata.months);
      setMonths(value);
      setValueTyped(`${baseMetadataPath}.months`, value, { shouldDirty: true });
    }

    if (stableMetadata.years !== undefined && stableMetadata.years !== null) {
      const value = Number(stableMetadata.years);
      setYears(value);
      setValueTyped(`${baseMetadataPath}.years`, value, { shouldDirty: true });
    }

    if (
      stableMetadata.negativeTimer !== undefined &&
      stableMetadata.negativeTimer !== null
    ) {
      const value = Boolean(stableMetadata.negativeTimer);
      setNegativeTimer(value);
      setValueTyped(`${baseMetadataPath}.negativeTimer`, value, {
        shouldDirty: true,
      });
    }

    if (
      stableMetadata.relativeTo !== undefined &&
      stableMetadata.relativeTo !== null
    ) {
      const value = String(stableMetadata.relativeTo || "");
      setRelativeTo(value);
      setValueTyped(`${baseMetadataPath}.relativeTo`, value, {
        shouldDirty: true,
      });
    }

    // Store nodeId in metadata for reference
    setValueTyped(`${baseMetadataPath}.nodeId`, nodeId, { shouldDirty: true });

    // Force an immediate flush to ensure values are saved
    immediateFlushUpdates();

    // Mark as initialized
    hasInitializedRef.current = true;
  }, [
    nodeId,
    stableMetadata,
    setValueTyped,
    baseMetadataPath,
    immediateFlushUpdates,
  ]);

  // Reset initialization flag and flush updates when component unmounts or node changes
  React.useEffect(() => {
    return () => {
      logger.log(`Cleaning up SetTimer node ${nodeId}`);
      hasInitializedRef.current = false;
      immediateFlushUpdates();
    };
  }, [nodeId, immediateFlushUpdates]);

  // Update form values when state changes
  const handleTimeChange = (field: string, value: number) => {
    setValueTyped(`${baseMetadataPath}.${field}`, value, { shouldDirty: true });
    handleInputChange(field, value);
  };

  // Generate options for select fields
  const generateOptions = (count: number) => {
    return Array.from({ length: count }, (_, i) => ({
      value: i,
      label: i.toString(),
    }));
  };

  const minutesOptions = generateOptions(61); // 0-60
  const hoursOptions = generateOptions(25); // 0-24
  const daysOptions = generateOptions(31); // 0-30
  const weeksOptions = generateOptions(5); // 0-4
  const monthsOptions = generateOptions(13); // 0-12
  const yearsOptions = generateOptions(4); // 0-3

  return (
    <div className="space-y-4">
      <Controller
        // @ts-ignore
        name={`${baseMetadataPath}.negativeTimer`}
        control={control}
        render={({ field }) => (
          <Checkbox
            isSelected={negativeTimer}
            onValueChange={(value) => {
              setNegativeTimer(value);
              field.onChange(value);
              handleSelectChange("negativeTimer", value as unknown as string);
            }}
          >
            Negative Timer
          </Checkbox>
        )}
      />
      <Controller
        // @ts-ignore
        name={`${baseMetadataPath}.relativeTo`}
        control={control}
        render={({ field }) => (
          <MemoizedInputWithParams
            type="text"
            placeholder="Relative To"
            isRequired
            value={relativeTo}
            onChange={(value) => {
              setRelativeTo(value);
              field.onChange(value);
              handleInputChange("relativeTo", value);
            }}
          />
        )}
      />
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Minutes"
          placeholder="Select minutes"
          selectedKeys={[minutes.toString()]}
          isRequired
          onChange={(e) => {
            const value = Number(e.target.value);
            setMinutes(value);
            handleTimeChange("minutes", value);
          }}
        >
          {minutesOptions.map((option) => (
            <SelectItem key={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </Select>

        <Select
          label="Hours"
          placeholder="Select hours"
          selectedKeys={[hours.toString()]}
          isRequired
          onChange={(e) => {
            const value = Number(e.target.value);
            setHours(value);
            handleTimeChange("hours", value);
          }}
        >
          {hoursOptions.map((option) => (
            <SelectItem key={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Days"
          placeholder="Select days"
          selectedKeys={[days.toString()]}
          isRequired
          onChange={(e) => {
            const value = Number(e.target.value);
            setDays(value);
            handleTimeChange("days", value);
          }}
        >
          {daysOptions.map((option) => (
            <SelectItem key={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </Select>

        <Select
          label="Weeks"
          placeholder="Select weeks"
          selectedKeys={[weeks.toString()]}
          isRequired
          onChange={(e) => {
            const value = Number(e.target.value);
            setWeeks(value);
            handleTimeChange("weeks", value);
          }}
        >
          {weeksOptions.map((option) => (
            <SelectItem key={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Months"
          placeholder="Select months"
          selectedKeys={[months.toString()]}
          isRequired
          onChange={(e) => {
            const value = Number(e.target.value);
            setMonths(value);
            handleTimeChange("months", value);
          }}
        >
          {monthsOptions.map((option) => (
            <SelectItem key={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </Select>

        <Select
          label="Years"
          placeholder="Select years"
          selectedKeys={[years.toString()]}
          isRequired
          onChange={(e) => {
            const value = Number(e.target.value);
            setYears(value);
            handleTimeChange("years", value);
          }}
        >
          {yearsOptions.map((option) => (
            <SelectItem key={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </Select>
      </div>
    </div>
  );
}

const SetTimer = (props: CommandComponentProps) => (
  <SetTimerContent {...props} />
);

export default SetTimer;
