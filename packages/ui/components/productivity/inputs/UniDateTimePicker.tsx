import React from "react";
import { DatePicker } from "@heroui/react";
import {
  ZonedDateTime,
  CalendarDate,
  CalendarDateTime,
} from "@internationalized/date";

export type DateTimeMode =
  | "date"
  | "datetime"
  | "zonedDateTime"
  | "absoluteDateTime";

export interface UniDateTimePickerProps {
  label?: string;
  mode?: DateTimeMode;
  defaultValue?: ZonedDateTime | CalendarDate | CalendarDateTime;
  value?: ZonedDateTime | CalendarDate | CalendarDateTime;
  onChange?: (
    date: ZonedDateTime | CalendarDate | CalendarDateTime | null
  ) => void;
  isRequired?: boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  errorMessage?: string;
  className?: string;
  labelPlacement?: "inside" | "outside" | "outside-left";
  hideTimeZone?: boolean;
  granularity?: "day" | "hour" | "minute" | "second";
  minValue?: ZonedDateTime | CalendarDate | CalendarDateTime;
  maxValue?: ZonedDateTime | CalendarDate | CalendarDateTime;
  isInvalid?: boolean;
}

const UniDateTimePicker: React.FC<UniDateTimePickerProps> = ({
  label,
  mode = "date",
  defaultValue,
  value,
  onChange,
  isRequired = false,
  isDisabled = false,
  isReadOnly = false,
  isInvalid,
  errorMessage,
  className = "",
  labelPlacement = "outside",
  hideTimeZone = false,
  granularity,
  minValue,
  maxValue,
}) => {
  const getDefaultValue = () => {
    if (defaultValue) return defaultValue;
    if (value) return value;
  };

  return (
    <DatePicker
      label={label}
      //   @ts-ignore 
      defaultValue={getDefaultValue()}
      //   @ts-ignore 
      value={value}
      onChange={onChange}
      isRequired={isRequired}
      isDisabled={isDisabled}
      isReadOnly={isReadOnly}
      isInvalid={isInvalid}
      errorMessage={errorMessage}
      className={className}
      labelPlacement={labelPlacement}
      hideTimeZone={hideTimeZone}
      granularity={granularity || (mode === "date" ? "day" : "minute")}
      minValue={minValue}
      maxValue={maxValue}
      popoverProps={{
        portalContainer: document.querySelector(".modal-add") || document.body,
      }}
    />
  );
};

export default UniDateTimePicker;