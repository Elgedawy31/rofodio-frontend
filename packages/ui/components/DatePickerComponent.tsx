// DatePickerField.tsx
import { DatePicker } from "rsuite";
import 'rsuite/DatePicker/styles/index.css';
import React, { useEffect } from 'react';

interface DatePickerFieldProps {
  label: string;
  required?: boolean;
  value: Date | null;
  onChange: (date: Date | null) => void;
  [key: string]: any;
}

export const DatePickerComponent = ({
  label,
  required = false,
  value,
  onChange,
  ...rest
}: DatePickerFieldProps) => {
  // Fix z-index and force downward opening
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement &&
            node.classList.contains('rs-picker-popup')) {
            node.style.zIndex = '9999';
            // Force downward opening for date picker
            if (node.classList.contains('placement-top')) {
              node.classList.remove('placement-top');
              node.classList.add('placement-bottom-start');
              // Adjust positioning if needed
              const inputRect = document.querySelector('.rs-picker-toggle')?.getBoundingClientRect();
              if (inputRect) {
                node.style.top = `${inputRect.bottom + window.scrollY}px`;
                node.style.left = `${inputRect.left + window.scrollX}px`;
              }
            }
          }
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div className="grow">
      <label className="block text-sm font-medium mb-1" htmlFor={label}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <DatePicker
          oneTap
          style={{ width: "100%" }}
          value={value}
          onChange={onChange}
          //   format="MMMM d, yyyy"
          placement="bottomStart" // Force downward opening
          preventOverflow={true}
          {...rest}
        />
      </div>
    </div>
  );
};