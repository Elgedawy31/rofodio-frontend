import {
  getLocalTimeZone,
  DateValue,
  parseDate,
} from "@internationalized/date";
import React from "react";
import { RRule } from "rrule";
import { DatePickerComponent } from "./DatePickerComponent";
import { UseFormWatch } from "react-hook-form";

// Define the interface for the day object in byDay array
interface ByDayValue {
  day: string;
  nth?: number;
}

// Define the props interface for the component
interface RecurringEventOptionsProps {
  isRecurring: boolean;
  setIsRecurring: (value: boolean) => void;
  frequency: number;
  setFrequency: (value: number) => void;
  interval: number;
  setInterval: (value: number) => void;
  byDay: ByDayValue[];
  setByDay: (value: ByDayValue[]) => void;
  untilDate: Date | null;
  setUntilDate: (value: Date | null) => void;
  count: number | null;
  setCount: (value: number | null) => void;
  endRecurrenceType: string;
  setEndRecurrenceType: (value: string) => void;
  watch: UseFormWatch<any>;
}

function RecurringEventOptions({
  isRecurring,
  setIsRecurring,
  frequency,
  setFrequency,
  interval,
  setInterval,
  byDay,
  setByDay,
  untilDate,
  setUntilDate,
  count,
  setCount,
  endRecurrenceType,
  setEndRecurrenceType,
  watch,
}: RecurringEventOptionsProps): React.ReactElement {
  // Convert untilDate to DateValue for DatePicker
  const untilCalendarDate = untilDate
    ? parseDate(untilDate.toISOString().split("T")[0])
    : null;

  const handleUntilDateChange = (date: Date | null): void => {
    if (date) {
      // Ensure time component is reset
      const newDate = new Date(date);
      newDate.setHours(0, 0, 0, 0);
      setUntilDate(newDate);
    } else {
      setUntilDate(null);
    }
  };

  return (
    <>
      <div className="mb-4 flex items-center space-x-2">
        <input
          type="checkbox"
          id="isRecurring"
          className="form-checkbox h-5 w-5 text-indigo-500 rounded border-gray-300 focus:ring-indigo-500"
          checked={isRecurring}
          onChange={(e) => setIsRecurring(e.target.checked)}
        />
        <label
          htmlFor="isRecurring"
          className="block text-sm font-medium cursor-pointer"
        >
          Make this a recurring event
        </label>
      </div>

      {isRecurring && (
        <div className="space-y-5 p-4 bg-slate-50 dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700">
          {/* Frequency Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                className="block text-sm font-medium mb-1"
                htmlFor="frequency"
              >
                Repeats
              </label>
              <select
                id="frequency"
                className="form-select w-full"
                value={frequency}
                onChange={(e) => setFrequency(parseInt(e.target.value))}
              >
                <option className="dark:bg-gray-800" value={RRule.DAILY}>
                  Daily
                </option>
                <option className="dark:bg-gray-800" value={RRule.WEEKLY}>
                  Weekly
                </option>
                <option className="dark:bg-gray-800" value={RRule.MONTHLY}>
                  Monthly
                </option>
                <option className="dark:bg-gray-800" value={RRule.YEARLY}>
                  Yearly
                </option>
                {/* <option className="dark:bg-gray-900" value={RRule.HOURLY}>
                  Hourly
                </option> */}
              </select>
            </div>

            <div>
              <label
                className="block text-sm font-medium mb-1"
                htmlFor="interval"
              >
                Repeat every
              </label>
              <div className="flex items-center">
                <input
                  id="interval"
                  type="number"
                  min="1"
                  className="form-input w-20 mr-2"
                  value={interval}
                  onChange={(e) => setInterval(parseInt(e.target.value) || 1)}
                />
                <span className="text-sm">
                  {frequency === RRule.YEARLY && "year(s)"}
                  {frequency === RRule.MONTHLY && "month(s)"}
                  {frequency === RRule.WEEKLY && "week(s)"}
                  {frequency === RRule.DAILY && "day(s)"}
                  {/* {frequency === RRule.HOURLY && "hour(s)"} */}
                </span>
              </div>
            </div>
          </div>

          {/* Weekly Frequency Options */}
          {frequency === RRule.WEEKLY && (
            <div className="pt-2">
              <label className="block text-sm font-medium mb-2">
                Repeat on
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { code: "SU", label: "Sun" },
                  { code: "MO", label: "Mon" },
                  { code: "TU", label: "Tue" },
                  { code: "WE", label: "Wed" },
                  { code: "TH", label: "Thu" },
                  { code: "FR", label: "Fri" },
                  { code: "SA", label: "Sat" },
                ].map((day) => (
                  <div
                    key={day.code}
                    className={`flex items-center justify-center w-10 h-10 rounded-full cursor-pointer text-sm ${byDay.some((d) => d.day === day.code)
                        ? "bg-indigo-500 text-white"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                      }`}
                    onClick={() => {
                      if (byDay.some((d) => d.day === day.code)) {
                        setByDay(byDay.filter((d) => d.day !== day.code));
                      } else {
                        setByDay([...byDay, { day: day.code }]);
                      }
                    }}
                  >
                    {day.label}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Monthly Frequency Options */}
          {frequency === RRule.MONTHLY && (
            <div className="pt-2">
              <label className="block text-sm font-medium mb-2">
                Repeats on
              </label>
              <div className="space-y-2">
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="month-by-date"
                    name="month-option"
                    className="form-radio text-indigo-500"
                    checked={byDay.length === 0}
                    onChange={() => setByDay([])}
                  />
                  <label htmlFor="month-by-date" className="ml-2 text-sm">
                    Monthly on day{" "}
                    {watch("startTime") && typeof watch("startTime").toDate === 'function'
                      ? new Date(
                        watch("startTime").toDate(getLocalTimeZone())
                      ).getDate()
                      : new Date().getDate()}
                  </label>
                </div>

                <div className="flex items-center">
                  <input
                    type="radio"
                    id="month-by-day"
                    name="month-option"
                    className="form-radio text-indigo-500"
                    checked={byDay.length > 0}
                    onChange={() => {
                      // Default to current weekday if switching to nth-day
                      const startDate = watch("startTime") && typeof watch("startTime").toDate === 'function'
                        ? new Date(
                          watch("startTime").toDate(getLocalTimeZone())
                        )
                        : new Date();

                      const dayOfWeek = startDate.getDay();
                      const weekdayCodes = [
                        "SU",
                        "MO",
                        "TU",
                        "WE",
                        "TH",
                        "FR",
                        "SA",
                      ];
                      const dayCode = weekdayCodes[dayOfWeek];

                      // Calculate which occurrence this is in the month (1st, 2nd, 3rd, 4th, or last)
                      const date = startDate.getDate();
                      const weekNum = Math.ceil(date / 7);

                      setByDay([{ day: dayCode, nth: weekNum }]);
                    }}
                  />

                  {byDay.length > 0 ? (
                    <div className="ml-2 flex items-center gap-2">
                      <select
                        className="form-select text-sm"
                        value={byDay[0].nth || 1}
                        onChange={(e) => {
                          setByDay([
                            {
                              ...byDay[0],
                              nth: parseInt(e.target.value),
                            },
                          ]);
                        }}
                      >
                        <option className="dark:bg-gray-800" value={1}>
                          First
                        </option>
                        <option className="dark:bg-gray-800" value={2}>
                          Second
                        </option>
                        <option className="dark:bg-gray-800" value={3}>
                          Third
                        </option>
                        <option className="dark:bg-gray-800" value={4}>
                          Fourth
                        </option>
                        <option className="dark:bg-gray-800" value={-1}>
                          Last
                        </option>
                      </select>
                      <select
                        className="form-select text-sm"
                        value={byDay[0].day}
                        onChange={(e) => {
                          setByDay([
                            {
                              ...byDay[0],
                              day: e.target.value,
                            },
                          ]);
                        }}
                      >
                        <option className="dark:bg-gray-800" value="SU">
                          Sunday
                        </option>
                        <option className="dark:bg-gray-800" value="MO">
                          Monday
                        </option>
                        <option className="dark:bg-gray-800" value="TU">
                          Tuesday
                        </option>
                        <option className="dark:bg-gray-800" value="WE">
                          Wednesday
                        </option>
                        <option className="dark:bg-gray-800" value="TH">
                          Thursday
                        </option>
                        <option className="dark:bg-gray-800" value="FR">
                          Friday
                        </option>
                        <option className="dark:bg-gray-800" value="SA">
                          Saturday
                        </option>
                      </select>
                      <span className="text-sm">of the month</span>
                    </div>
                  ) : (
                    <label htmlFor="month-by-day" className="ml-2 text-sm">
                      Monthly on the
                    </label>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Yearly Option Hint */}
          {frequency === RRule.YEARLY && (
            <div className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 p-3 rounded-md text-sm">
              This event will repeat yearly on{" "}
              {watch("startTime") && typeof watch("startTime").toDate === 'function'
                ? new Date(
                  watch("startTime").toDate(getLocalTimeZone())
                ).toLocaleDateString(undefined, {
                  month: "long",
                  day: "numeric",
                })
                : "the selected date"}
            </div>
          )}

          {/* End recurrence options */}
          <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
            <label className="block text-sm font-medium mb-2">Ends</label>
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="radio"
                  id="end-never"
                  name="end-recurrence"
                  value="never"
                  checked={endRecurrenceType === "never"}
                  onChange={() => setEndRecurrenceType("never")}
                  className="form-radio text-indigo-500"
                />
                <label htmlFor="end-never" className="ml-2 text-sm">
                  Never
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="radio"
                  id="end-count"
                  name="end-recurrence"
                  value="count"
                  checked={endRecurrenceType === "count"}
                  onChange={() => {
                    setEndRecurrenceType("count");
                    if (!count) setCount(10);
                  }}
                  className="form-radio text-indigo-500"
                />
                <label htmlFor="end-count" className="ml-2 text-sm">
                  After
                </label>
                {endRecurrenceType === "count" && (
                  <div className="flex items-center ml-2">
                    <input
                      type="number"
                      min="1"
                      className="form-input w-16 text-sm"
                      value={count || ""}
                      onChange={(e) =>
                        setCount(parseInt(e.target.value) || null)
                      }
                      placeholder="10"
                    />
                    <span className="ml-2 text-sm">occurrence(s)</span>
                  </div>
                )}
              </div>

              <div className="flex items-center">
                <input
                  type="radio"
                  id="end-until"
                  name="end-recurrence"
                  value="until"
                  checked={endRecurrenceType === "until"}
                  onChange={() => {
                    setEndRecurrenceType("until");
                    if (!untilDate) {
                      // Default to 3 months from now with time set to midnight
                      const threeMonthsLater = new Date();
                      threeMonthsLater.setMonth(
                        threeMonthsLater.getMonth() + 3
                      );
                      // Reset time component to avoid granularity issues
                      threeMonthsLater.setHours(0, 0, 0, 0);
                      setUntilDate(threeMonthsLater);
                    }
                  }}
                  className="form-radio text-indigo-500"
                />
                <label htmlFor="end-until" className="ml-2 text-sm">
                  On
                </label>
                {endRecurrenceType === "until" && (
                  <div className="ml-2">
                    <DatePickerComponent
                      label="Until Date"
                      value={untilDate}
                      onChange={handleUntilDateChange}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default RecurringEventOptions;
