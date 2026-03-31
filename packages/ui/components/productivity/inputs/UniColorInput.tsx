import React from 'react';
import { forwardRef, useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { Input } from "@heroui/react";
import { HexColorPicker } from "react-colorful";

interface UniColorInputProps {
  label?: string;
  placeholder?: string;
  value?: string;
  onChange?: (event: { target: { value: string; name?: string } }) => void;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  className?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  errorMessage?: string;
  name?: string;
  isInvalid?: boolean;
}

const isValidHex = (color: string) => /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);

const UniColorInput = forwardRef<HTMLInputElement, UniColorInputProps>(({
  label,
  placeholder = "#000000",
  value = "#000000",
  onChange,
  onBlur,
  className,
  isRequired,
  isDisabled,
  errorMessage: customErrorMessage,
  name,
  isInvalid,
  ...props
}, ref) => {
  const [localValue, setLocalValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setIsPickerOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Memoize error state
  const error = useMemo(() => {
    if (!isFocused) return customErrorMessage;
    if (!localValue.startsWith('#')) return 'Color must start with #';
    if (!isValidHex(localValue)) return 'Invalid hex color';
    return customErrorMessage;
  }, [localValue, isFocused, customErrorMessage]);

  // Format color value to ensure it starts with #
  const formatColorValue = useCallback((color: string) => {
    if (!color) return '#';
    if (!color.startsWith('#')) return `#${color}`;
    return color;
  }, []);

  // Handle text input change
  const handleInputChange = useCallback((value: string) => {
    const formattedValue = formatColorValue(value);
    setLocalValue(formattedValue);

    // Only trigger onChange if it's a valid hex color
    if (isValidHex(formattedValue)) {
      onChange?.({ target: { value: formattedValue, name } });
    }
  }, [formatColorValue, onChange, name]);

  // Handle color picker change
  const handleColorPickerChange = useCallback((newColor: string) => {
    setLocalValue(newColor);
    onChange?.({ target: { value: newColor, name } });
  }, [onChange, name]);

  // Memoize the preview color
  const previewColor = useMemo(() =>
    isValidHex(localValue) ? localValue : '#000000'
    , [localValue]);

  const inputProps = {
    ref,
    name,
    value: localValue,
    placeholder,
    isDisabled,
    errorMessage: isInvalid ? error : undefined,
    onFocus: () => setIsFocused(true),
    onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      onBlur?.(e);
    },
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => handleInputChange(e.target.value),
    startContent: (
      <div
        className="w-6 h-6 rounded border"
        style={{ backgroundColor: previewColor }}
      />
    ),
    className: "flex-1",
    isInvalid: isInvalid,
    color: isInvalid ? "danger" as const : "default" as const
  };

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm text-default-600 mb-1.5">
          {label}
          {isRequired && <span className="text-danger">*</span>}
        </label>
      )}
      <div className="flex items-center gap-2">
        <Input
          {...inputProps}
        />
        <div className="relative" ref={pickerRef}>
          <button
            type="button"
            onClick={() => !isDisabled && setIsPickerOpen(!isPickerOpen)}
            className="w-10 h-10 p-1 rounded border cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            style={{ backgroundColor: previewColor }}
            disabled={isDisabled}
          />
          {isPickerOpen && !isDisabled && (
            <div className="absolute right-0 top-12 z-50">
              <HexColorPicker
                color={previewColor}
                onChange={handleColorPickerChange}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

UniColorInput.displayName = 'UniColorInput';

export default UniColorInput;
