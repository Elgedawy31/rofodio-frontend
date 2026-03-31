import { DatePicker, ButtonToolbar, Button } from "rsuite";
import 'rsuite/DatePicker/styles/index.css';
import React, { useEffect } from 'react';

interface TimePickerFieldProps {
  label: string;
  required?: boolean;
  value: Date | null;
  onChange: (date: Date | null) => void;
  [key: string]: any;
}

export const TimePickerField = ({
  label,
  required = false,
  value,
  onChange,
  ...rest
}: TimePickerFieldProps) => {
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement &&
            node.classList.contains('rs-picker-popup')) {
            node.style.zIndex = '9999';
          }
        });
      });
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="grow">
      <label className="block text-sm font-medium mb-1" htmlFor={label}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <DatePicker
          style={{ width: "100%" }}
          value={value}
          onChange={onChange}
          format="hh:mm aa"
          ranges={[]}
          hideHours={(hour: number) => false}
          hideMinutes={(minute: number) => false}
          showMeridian
          placement="bottomStart"
          preventOverflow={true}
          {...rest}
        />
      </div>
    </div>
  );
};