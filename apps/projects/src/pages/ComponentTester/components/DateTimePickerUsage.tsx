import React from 'react';
import { Card, CardBody } from "@heroui/react";
import UniDateTimePicker from "@rofodio/ui/uni-data-input";
import { toZoned, parseDate, now, getLocalTimeZone } from "@internationalized/date";

function DateTimePickerUsage() {
  const timezone = getLocalTimeZone();
  const currentDate = now(timezone);

  return (
    <div className="flex flex-col gap-6">
      {/* Basic Examples */}
      <Card>
        <CardBody>
          <h3 className="text-lg font-semibold mb-4">Basic Usage</h3>
          <div className="flex flex-wrap gap-4">
            {/* Simple Date Picker */}
            <UniDateTimePicker
              label="Date Only"
              mode="date"
              className="max-w-xs"
              onChange={(date) => {
                // if (date) console.log('Selected date:', date.toString());
              }}
            />

            {/* Date and Time */}
            <UniDateTimePicker
              label="Date and Time"
              mode="datetime"
              className="max-w-xs"
              onChange={(datetime) => {
                // if (datetime) console.log('Selected datetime:', datetime.toString());
              }}
            />

            {/* Zoned Date Time */}
            <UniDateTimePicker
              label="Zoned Date Time"
              mode="zonedDateTime"
              className="max-w-xs"
              defaultValue={toZoned(currentDate, timezone)}
            />
          </div>
        </CardBody>
      </Card>

      {/* Advanced Examples */}
      <Card>
        <CardBody>
          <h3 className="text-lg font-semibold mb-4">Advanced Usage</h3>
          <div className="flex flex-wrap gap-4">
            {/* With Default Value */}
            <UniDateTimePicker
              label="With Default Value"
              mode="date"
              defaultValue={parseDate('2024-02-14')}
              className="max-w-xs"
            />

            {/* Required Field */}
            <UniDateTimePicker
              label="Required Field"
              mode="datetime"
              isRequired
              errorMessage="This field is required"
              className="max-w-xs"
            />

            {/* With Granularity */}
            <UniDateTimePicker
              label="With Seconds"
              mode="datetime"
              granularity="second"
              className="max-w-xs"
            />
          </div>
        </CardBody>
      </Card>

      {/* States and Variations */}
      <Card>
        <CardBody>
          <h3 className="text-lg font-semibold mb-4">States and Variations</h3>
          <div className="flex flex-wrap gap-4">
            {/* Disabled State */}
            <UniDateTimePicker
              label="Disabled Picker"
              mode="date"
              isDisabled
              defaultValue={parseDate('2024-02-14')}
              className="max-w-xs"
            />

            {/* Read Only */}
            <UniDateTimePicker
              label="Read Only"
              mode="datetime"
              isReadOnly
              defaultValue={currentDate}
              className="max-w-xs"
            />

            {/* Hide Time Zone */}
            <UniDateTimePicker
              label="Hidden Time Zone"
              mode="zonedDateTime"
              hideTimeZone
              defaultValue={toZoned(currentDate, timezone)}
              className="max-w-xs"
            />
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

export default DateTimePickerUsage;