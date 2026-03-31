import React from "react";
import { Select, SelectItem } from "@heroui/react";
import type { CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { useFormContext } from "react-hook-form";
import { type ProcedureSchema } from "@/lib/schemas/procedure.schema";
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

function AddDelayContent({
    metadata,
    onSave,
    index,
    nodeId,
    nodePath,
}: CommandComponentProps) {
    // Use a stable reference to metadata to prevent unnecessary rerenders
    const stableMetadata = useStableMetadata(metadata);
    const { setValue, getValues } = useFormContext<ProcedureSchema>();

    // Reference to track if the component has been initialized
    const hasInitializedRef = React.useRef(false);

    // Generate the metadata path - either use the nodePath with metadata suffix or fall back to old behavior
    const baseMetadataPath = nodePath
        ? `${nodePath}.metadata`
        : `actions.${index}.metadata`;

    // Cast setValue and getValues to any type to allow dynamic paths
    const setValueTyped = setValue as any;
    const getValuesTyped = getValues as any;

    // Use the same helper hook that CreateTask and CreateJob use
    const { handleInputChange, immediateFlushUpdates } = useProFormUpdate({
        index,
        stableMetadata,
        onSave,
        setValue: setValueTyped,
        getValues: getValuesTyped,
        basePath: baseMetadataPath,
    });

    // Initialize state from metadata with proper defaults
    const [minutes, setMinutes] = React.useState<number>(() => {
        const value = stableMetadata.minutes;
        return value !== undefined ? Number(value) : 0;
    });
    const [hours, setHours] = React.useState<number>(() => {
        const value = stableMetadata.hours;
        return value !== undefined ? Number(value) : 0;
    });
    const [days, setDays] = React.useState<number>(() => {
        const value = stableMetadata.days;
        return value !== undefined ? Number(value) : 1;
    });
    const [weeks, setWeeks] = React.useState<number>(() => {
        const value = stableMetadata.weeks;
        return value !== undefined ? Number(value) : 0;
    });
    const [months, setMonths] = React.useState<number>(() => {
        const value = stableMetadata.months;
        return value !== undefined ? Number(value) : 0;
    });
    const [years, setYears] = React.useState<number>(() => {
        const value = stableMetadata.years;
        return value !== undefined ? Number(value) : 0;
    });

    // Initialize form with existing metadata once
    React.useEffect(() => {
        if (!baseMetadataPath || hasInitializedRef.current) return;

        // Store nodeId in metadata for reference
        if (nodeId) {
            setValueTyped(`${baseMetadataPath}.nodeId`, nodeId, {
                shouldDirty: true,
            });
        }

        // Set initial values
        setValueTyped(`${baseMetadataPath}.minutes`, minutes, {
            shouldDirty: true,
        });
        setValueTyped(`${baseMetadataPath}.hours`, hours, { shouldDirty: true });
        setValueTyped(`${baseMetadataPath}.days`, days, { shouldDirty: true });
        setValueTyped(`${baseMetadataPath}.weeks`, weeks, { shouldDirty: true });
        setValueTyped(`${baseMetadataPath}.months`, months, { shouldDirty: true });
        setValueTyped(`${baseMetadataPath}.years`, years, { shouldDirty: true });

        // Mark as initialized
        hasInitializedRef.current = true;

        console.log("AddDelay: Initialized form with metadata:", stableMetadata);
    }, [
        baseMetadataPath,
        nodeId,
        setValueTyped,
        minutes,
        hours,
        days,
        weeks,
        months,
        years,
        stableMetadata,
    ]);

    // Reset initialization flag if node changes
    React.useEffect(() => {
        return () => {
            hasInitializedRef.current = false;
        };
    }, [nodeId]);

    // Ensure pending updates are flushed when component unmounts
    React.useEffect(() => {
        return () => {
            console.log("AddDelay unmounting - flushing updates immediately");
            immediateFlushUpdates();
        };
    }, [immediateFlushUpdates]);

    // Also flush updates when nodeId changes
    React.useEffect(() => {
        if (nodeId) {
            console.log("AddDelay nodeId changed - flushing updates immediately");
            immediateFlushUpdates();
        }
    }, [nodeId, immediateFlushUpdates]);

    // Update form values when state changes
    const handleTimeChange = (field: string, value: number) => {
        setValueTyped(`${baseMetadataPath}.${field}`, value, { shouldDirty: true });
        handleInputChange(field, value);
    };

    // Update state variables and form
    const updateMinutes = (value: number) => {
        setMinutes(value);
        handleTimeChange("minutes", value);
    };

    const updateHours = (value: number) => {
        setHours(value);
        handleTimeChange("hours", value);
    };

    const updateDays = (value: number) => {
        setDays(value);
        handleTimeChange("days", value);
    };

    const updateWeeks = (value: number) => {
        setWeeks(value);
        handleTimeChange("weeks", value);
    };

    const updateMonths = (value: number) => {
        setMonths(value);
        handleTimeChange("months", value);
    };

    const updateYears = (value: number) => {
        setYears(value);
        handleTimeChange("years", value);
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
            <div className="grid grid-cols-2 gap-4">
                <Select
                    label="Minutes"
                    placeholder="Select minutes"
                    selectedKeys={[minutes.toString()]}
                    isRequired
                    onChange={(e) => updateMinutes(Number(e.target.value))}
                    value={minutes.toString()}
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
                    onChange={(e) => updateHours(Number(e.target.value))}
                    value={hours.toString()}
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
                    onChange={(e) => updateDays(Number(e.target.value))}
                    value={days.toString()}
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
                    onChange={(e) => updateWeeks(Number(e.target.value))}
                    value={weeks.toString()}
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
                    onChange={(e) => updateMonths(Number(e.target.value))}
                    value={months.toString()}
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
                    onChange={(e) => updateYears(Number(e.target.value))}
                    value={years.toString()}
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

const AddDelay = (props: CommandComponentProps) => (
    <AddDelayContent {...props} />
);

export default AddDelay;
