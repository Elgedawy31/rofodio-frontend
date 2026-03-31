import UniModal from "@/components/modals/UniModal";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState, useEffect } from "react";
import { Input, Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, Button, DateRangePicker } from "@heroui/react";

// Define a custom type for our form values
interface FormValues {
  unit: "hours" | "days";
  fromHour?: string;
  toHour?: string;
  startDate?: Date;
  endDate?: Date;
}

interface ExpertationAccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: FormValues) => void;
}

// Get today's date at midnight for comparison
const today = new Date();
today.setHours(0, 0, 0, 0);

// Create a schema that will validate our form values
const schema = z.object({
  unit: z.enum(["hours", "days"]),
  fromHour: z
    .string()
    .min(1, "From hour is required")
    .refine((val) => {
      const num = parseInt(val);
      return !isNaN(num) && num >= 0 && num <= 23;
    }, "Hour must be between 0 and 23")
    .optional(),
  toHour: z
    .string()
    .min(1, "To hour is required")
    .refine((val) => {
      const num = parseInt(val);
      return !isNaN(num) && num >= 0 && num <= 23;
    }, "Hour must be between 0 and 23")
    .optional(),
  startDate: z.preprocess(
    (val: any) => {
      if (val instanceof Date) return val;
      if (val && typeof val === 'object' && 'toDate' in val && typeof val.toDate === 'function') return val.toDate();
      return new Date(val);
    },
    z.date()
      .refine((date) => {
        // Start date must be today or in the future
        return date >= today;
      }, "Start date must be today or in the future")
  ).optional(),
  endDate: z.preprocess(
    (val: any) => {
      if (val instanceof Date) return val;
      if (val && typeof val === 'object' && 'toDate' in val && typeof val.toDate === 'function') return val.toDate();
      return new Date(val);
    },
    z.date()
  ).optional(),
}).refine((data: any) => {
  // Skip validation if dates are not provided or unit is not days
  if (data.unit !== "days" || !data.startDate || !data.endDate) {
    return true;
  }
  // End date must be after start date
  return data.endDate > data.startDate;
}, {
  message: "End date must be after start date",
  path: ["endDate"]
}).refine((data: any) => {
  // Validate fromHour and toHour only if unit is hours
  if (data.unit === "hours") {
    return data.fromHour && data.fromHour.trim() !== "" && 
           data.toHour && data.toHour.trim() !== "";
  }
  return true;
}, {
  message: "From hour and To hour are required when unit is Hours",
  path: ["fromHour"]
}).refine((data: any) => {
  // Validate startDate and endDate only if unit is days
  if (data.unit === "days") {
    return data.startDate && data.endDate;
  }
  return true;
}, {
  message: "Start date and End date are required when unit is Days",
  path: ["startDate"]
});

function ExpertationAccessModal({ isOpen, onClose, onSave }: ExpertationAccessModalProps) {
  const [unit, setUnit] = useState<"hours" | "days">("hours");
  const [dateRange, setDateRange] = useState(null);
  const [dateError, setDateError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
    reset,
    trigger
  } = useForm<FormValues>({
    resolver: zodResolver(schema) as any, // Type assertion to avoid TypeScript errors
    defaultValues: {
      unit: "hours",
      fromHour: "",
      toHour: "",
      startDate: undefined,
      endDate: undefined,
    },
  });

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      reset({
        unit: "hours",
        fromHour: "",
        toHour: "",
        startDate: undefined,
        endDate: undefined,
      });
      setDateRange(null);
      setDateError(null);
    }
  }, [isOpen, reset]);

  const watchedUnit = watch("unit");
  const fromHour = watch("fromHour");
  const toHour = watch("toHour");
  const startDate = watch("startDate");
  const endDate = watch("endDate");

  const totalHours =
    fromHour && toHour
      ? parseInt(toHour) > parseInt(fromHour)
        ? parseInt(toHour) - parseInt(fromHour)
        : 0
      : 0;

  // Update form values when dateRange changes
  const handleDateRangeChange = (newRange: any) => {
    setDateRange(newRange);
    setDateError(null);
    
    if (newRange) {
      // Convert date objects to proper Date instances if needed
      const startDate = newRange.start instanceof Date 
        ? newRange.start 
        : (newRange.start && typeof newRange.start === 'object' && 'toDate' in newRange.start && typeof newRange.start.toDate === 'function') 
          ? newRange.start.toDate() 
          : new Date(newRange.start);
          
      const endDate = newRange.end instanceof Date 
        ? newRange.end 
        : (newRange.end && typeof newRange.end === 'object' && 'toDate' in newRange.end && typeof newRange.end.toDate === 'function') 
          ? newRange.end.toDate() 
          : new Date(newRange.end);
      
      setValue("startDate", startDate);
      setValue("endDate", endDate);
      
      // Validate dates
      // Check if start date is today or future
      if (startDate < today) {
        setDateError("Start date must be today or in the future");
        return;
      }
      
      // Check if end date is after start date
      if (endDate <= startDate) {
        setDateError("End date must be after start date");
        return;
      }
      
      // Trigger validation
      trigger(["startDate", "endDate"]);
    } else {
      setValue("startDate", undefined);
      setValue("endDate", undefined);
    }
  };

  // Define the submit handler with the correct type for react-hook-form
  const onSubmit = (data: any) => {
    // Cast the data to our FormValues type
    const formData = data as FormValues;
    
    // Ensure we have proper Date objects
    const startDate = formData.startDate instanceof Date ? formData.startDate : formData.startDate ? new Date(formData.startDate) : undefined;
    const endDate = formData.endDate instanceof Date ? formData.endDate : formData.endDate ? new Date(formData.endDate) : undefined;
    
    // Calculate duration in days if applicable
    let durationDays: number | undefined = undefined;
    if (formData.unit === "days" && startDate && endDate) {
      const diffTime = endDate.getTime() - startDate.getTime();
      durationDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
    
    // Create a formatted object to return
    const formattedData = {
      ...formData,
      startDate, // Use the properly converted Date objects
      endDate,
      // Format dates for display if needed
      formattedStartDate: startDate ? startDate.toLocaleDateString() : undefined,
      formattedEndDate: endDate ? endDate.toLocaleDateString() : undefined,
      // Include calculated durations
      durationDays,
      durationHours: formData.unit === "hours" && formData.fromHour && formData.toHour ? totalHours : undefined
    };
    
    // Save the data and close the modal
    onSave(formattedData);
    onClose(); // Close the modal after saving
  };


  return (
    <UniModal
      isOpen={isOpen}
      onClose={onClose}
      title="Expiration Access"
      onSave={handleSubmit(onSubmit)}
      saveButtonText="Create"
      cancelButtonText="Cancel"
      isLoading={false}
      className="min-h-[50vh]"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex flex-col gap-4">
          {/* Unit Selector */}
          <Controller
            control={control}
            name="unit"
            render={({ field: { value, onChange } }) => (
              <Dropdown>
                <DropdownTrigger>
                  <Button variant="bordered" className="w-full flex justify-between items-center">
                    {value === "hours" ? "Hours" : "Days"}
                  </Button>
                </DropdownTrigger>
                <DropdownMenu
                  selectionMode="single"
                  selectedKeys={new Set([value])}
                  onSelectionChange={(keys) => {
                    const selected = Array.from(keys)[0] as "hours" | "days";
                    setUnit(selected);
                    onChange(selected);
                  }}
                >
                  <DropdownItem key="hours">Hours</DropdownItem>
                  <DropdownItem key="days">Days</DropdownItem>
                </DropdownMenu>
              </Dropdown>
            )}
          />

          {/* Hours Section */}
          {watchedUnit === "hours" && (
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <Controller
                  control={control}
                  name="fromHour"
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="number"
                      min={0}
                      max={23}
                      labelPlacement="outside"
                      placeholder="From hour (0-23)"
                      isInvalid={!!errors.fromHour}
                      errorMessage={errors.fromHour?.message}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  )}
                />
                <Controller
                  control={control}
                  name="toHour"
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="number"
                      min={0}
                      max={23}
                      labelPlacement="outside"
                      placeholder="To hour (0-23)"
                      isInvalid={!!errors.toHour}
                      errorMessage={errors.toHour?.message}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                  )}
                />
              </div>
              <div className="text-xs text-gray-600">
                Total hours: <span className="font-semibold">{totalHours}</span>
              </div>
            </div>
          )}

          {/* Days Section */}
          {watchedUnit === "days" && (
            <div className="flex flex-col gap-2">
              <DateRangePicker
                label="Access Duration"
                variant="bordered"
                value={dateRange}
                onChange={handleDateRangeChange}
                // Use a different approach to limit dates if available
                // If isDateDisabled is not supported, we'll rely on our validation logic
              />
              {dateError && (
                <p className="text-red-500 text-sm mt-1">{dateError}</p>
              )}
              {errors.startDate && (
                <p className="text-red-500 text-sm mt-1">{errors.startDate.message}</p>
              )}
              {errors.endDate && (
                <p className="text-red-500 text-sm mt-1">{errors.endDate.message}</p>
              )}
              {startDate && endDate && !dateError && (
                <div className="text-xs text-gray-600 mt-1">
                  Duration: <span className="font-semibold">
                    {(() => {
                      // Ensure we have proper Date objects
                      const start = startDate instanceof Date ? startDate : new Date(startDate);
                      const end = endDate instanceof Date ? endDate : new Date(endDate);
                      
                      // Calculate the difference in days
                      const diffTime = end.getTime() - start.getTime();
                      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                      
                      return diffDays;
                    })()} days
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </form>
    </UniModal>
  );
}

export default ExpertationAccessModal;
