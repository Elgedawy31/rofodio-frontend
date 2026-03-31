import { DatePicker } from "@heroui/react";
import React, { memo } from "react";

interface DateTimePickerFieldProps {
  label: string;
  required?: boolean;
  [key: string]: any;
}

const DateTimePickerField = ({
  label,
  required = false,
  ...rest
}: DateTimePickerFieldProps) => {
  return (
    <div className="grow">
      <label className="block text-sm font-medium mb-1" htmlFor={label}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <DatePicker
        aria-labelledby={label}
        variant="bordered"
        className="bg-white dark:bg-gray-900/30 focus:ring-0 focus:ring-offset-0 dark:disabled:bg-gray-700/30 rounded-xl"
        size="md"
        radius="sm"
        color="primary"
        granularity="minute"
        hideTimeZone={true}
        {...rest}
      />
    </div>
  );
};

export default memo(DateTimePickerField);
