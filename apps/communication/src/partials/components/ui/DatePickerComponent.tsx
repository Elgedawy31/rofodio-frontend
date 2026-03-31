// DatePickerField.tsx
import { DatePicker } from "rsuite";

import 'rsuite/DatePicker/styles/index.css';
import { useEffect, useState } from 'react';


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
  // Check if dark mode is enabled
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Check initial dark mode state
    const isDark = document.documentElement.classList.contains('dark');
    setIsDarkMode(isDark);

    // Create a MutationObserver to watch for class changes on the html element
    const darkModeObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'class') {
          const isDark = document.documentElement.classList.contains('dark');
          setIsDarkMode(isDark);
        }
      });
    });

    darkModeObserver.observe(document.documentElement, { attributes: true });

    return () => darkModeObserver.disconnect();
  }, []);

  // Fix z-index and force downward opening, and apply dark mode styles
  useEffect(() => {
    // Apply dark mode styles to the picker toggle (input field)
    const applyDarkModeToToggle = () => {
      const toggles = document.querySelectorAll('.rs-picker-toggle');
      toggles.forEach((toggle) => {
        if (toggle instanceof HTMLElement) {
          if (isDarkMode) {
            toggle.style.backgroundColor = 'transparent';
            toggle.style.color = '#e5e7eb'; // dark:text-gray-200
            toggle.style.borderColor = '#4b5563'; // dark:border-gray-600
          } else {
            toggle.style.backgroundColor = '';
            toggle.style.color = '';
            toggle.style.borderColor = '';
          }
        }
      });
    };

    // Apply styles initially
    applyDarkModeToToggle();

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement &&
            node.classList.contains('rs-picker-popup')) {
            node.style.zIndex = '9999';

            // Apply dark mode styles if needed
            if (isDarkMode) {
              node.style.backgroundColor = '#1f2937'; // dark:bg-gray-800
              node.style.color = '#e5e7eb'; // dark:text-gray-200
              node.style.borderColor = '#4b5563'; // dark:border-gray-600

              // Also reapply styles to the toggle
              applyDarkModeToToggle();

              // Style calendar cells
              const calendarCells = node.querySelectorAll('.rs-calendar-table-cell-content');
              calendarCells.forEach((cell) => {
                if (cell instanceof HTMLElement) {
                  cell.style.color = '#e5e7eb'; // dark:text-gray-200
                  cell.style.backgroundColor = '#1f2937'; // dark:bg-gray-800

                }
              });

              // Style calendar header
              const calendarHeader = node.querySelector('.rs-calendar-header');
              if (calendarHeader instanceof HTMLElement) {
                calendarHeader.style.color = '#e5e7eb'; // dark:text-gray-200
                calendarHeader.style.backgroundColor = '#1f2937'; // dark:bg-gray-800

              }

              // Style month/year dropdown
              const dropdowns = node.querySelectorAll('.rs-picker-select-menu-item');
              dropdowns.forEach((dropdown) => {
                if (dropdown instanceof HTMLElement) {
                  dropdown.style.color = '#e5e7eb'; // dark:text-gray-200
                  dropdown.style.backgroundColor = '#1f2937'; // dark:bg-gray-800
                }
              });
            }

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
  }, [isDarkMode]);

  return (
    <div className="grow">
      <label className="block text-sm font-medium mb-1 dark:text-gray-200" htmlFor={label}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <DatePicker
          oneTap
          style={{
            width: "100%",
            ...(isDarkMode ? {
              backgroundColor: 'transparent', // Make background transparent
              color: '#e5e7eb', // dark:text-gray-200
              borderColor: '#4b5563', // dark:border-gray-600
            } : {})
          }}
          value={value}
          onChange={onChange}
          placement="bottomStart" // Force downward opening
          preventOverflow={true}
          className={isDarkMode ? 'dark-mode-datepicker' : ''}
          {...rest}
        />
      </div>
    </div>
  );
};
