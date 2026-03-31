/* eslint-disable @typescript-eslint/no-unused-vars */
import React from "react";
import {
  Input,
  Select,
  SelectItem,
  Textarea,
  InputProps,
  SelectProps,
  TextAreaProps,
  Selection,
  Autocomplete,
  AutocompleteItem,
  AutocompleteProps,
} from "@heroui/react";

export type Option = {
  value: string;
  label: string;
};

type BaseCommonProps = {
  label?: string;
  placeholder?: string;
  helperText?: string;
  errorMessage?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  className?: string;
  description?: string;
  value?: string | string[] | null;
  defaultValue?: string;
  variant?: "flat" | "bordered" | "faded" | "underlined";
  color?:
  | "default"
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger";
  size?: "sm" | "md" | "lg";
  radius?: "none" | "sm" | "md" | "lg" | "full";
  labelPlacement?: "inside" | "outside" | "outside-left";
  name?: string;
  isInvalid?: boolean;
};

type TextInputProps = Omit<InputProps, keyof BaseCommonProps> &
  BaseCommonProps & {
    type: "text" | "email" | "password" | "number" | "tel" | "url" | "search";
    startContent?: React.ReactNode;
    endContent?: React.ReactNode;
    onChange?: (
      event:
        | React.ChangeEvent<HTMLInputElement>
        | { target: { value: string; name?: string } }
    ) => void;
    onBlur?: React.FocusEventHandler<HTMLInputElement>;
    onFocus?: React.FocusEventHandler<HTMLInputElement>;
  };

type SelectInputProps = Omit<
  SelectProps<Option>,
  keyof BaseCommonProps | "children"
> &
  BaseCommonProps & {
    type: "select";
    options: Option[];
    multiple?: boolean;
    onChange?: (event: {
      target: { value: string | string[]; name?: string };
    }) => void;
    onBlur?: React.FocusEventHandler<HTMLSelectElement>;
  };

type AutocompleteInputProps = Omit<
  AutocompleteProps<Option>,
  keyof BaseCommonProps | "children"
> &
  BaseCommonProps & {
    type: "autocomplete";
    options: Option[];
    onChange?: (event: { target: { value: string; name?: string } }) => void;
    onSelectionChange?: (key: React.Key | null) => void;
    selectedKey?: React.Key | null;
    defaultItems?: Option[];
  };

type TextareaInputProps = Omit<TextAreaProps, keyof BaseCommonProps> &
  BaseCommonProps & {
    type: "textarea";
    minRows?: number;
    maxRows?: number;
    onChange?: (
      event:
        | React.ChangeEvent<HTMLTextAreaElement>
        | { target: { value: string; name?: string } }
    ) => void;
    onBlur?: React.FocusEventHandler<HTMLTextAreaElement>;
  };

export type UniTextInputProps =
  | TextInputProps
  | SelectInputProps
  | TextareaInputProps
  | AutocompleteInputProps;

const UniTextInput = React.forwardRef<HTMLElement, UniTextInputProps>(
  (props, ref) => {
    const {
      type,
      label,
      placeholder,
      helperText,
      errorMessage,
      isRequired,
      isDisabled,
      isReadOnly,
      className,
      description,
      value,
      defaultValue,
      variant = "bordered",
      color = "default",
      size = "md",
      radius = "sm",
      labelPlacement = "inside",
      isInvalid,
      ...restProps
    } = props;

    const handleChange = (value: string | Selection) => {
      const { onChange, name, multiple } = props as SelectInputProps;
      if (onChange) {
        if (typeof value === "string") {
          onChange({ target: { value, name } });
        } else {
          // Convert Selection to array of strings
          const selectedValues = Array.from(value).map(String);
          onChange({
            target: {
              value: multiple ? selectedValues : selectedValues.join(","),
              name,
            },
          });
        }
      }
    };

    const handleAutocompleteChange = (key: React.Key | null) => {
      const { onChange, name, onSelectionChange } =
        props as AutocompleteInputProps;
      if (onSelectionChange) {
        onSelectionChange(key);
      }
      if (onChange && key) {
        onChange({ target: { value: key.toString(), name } });
      }
    };

    const commonProps = {
      label,
      placeholder,
      helperText,
      errorMessage: isInvalid ? errorMessage : undefined,
      isRequired,
      isDisabled,
      isReadOnly,
      className,
      description,
      defaultValue,
      variant,
      color: isInvalid ? "danger" : color,
      size,
      radius,
      labelPlacement,
      isInvalid,
    };

    switch (type) {
      case "autocomplete": {
        const {
          options,
          onChange,
          onSelectionChange,
          selectedKey,
          defaultItems,
          ...autocompleteRestProps
        } = restProps as AutocompleteInputProps;

        return (
          // @ts-expect-error ignore
          <Autocomplete
            {...commonProps}
            {...autocompleteRestProps}
            ref={ref as React.Ref<HTMLInputElement>}
            defaultItems={defaultItems || options}
            selectedKey={selectedKey || (value as string)}
            onSelectionChange={handleAutocompleteChange}
            classNames={{
              listboxWrapper: "max-h-[320px]",
              selectorButton: "min-h-unit-10 py-2 hover:bg-transparent",
            }}
            aria-label={label || placeholder || `${type || 'autocomplete'} input`}

          >
            {(item) => (
              <AutocompleteItem key={item.value}>{item.label}</AutocompleteItem>
            )}
          </Autocomplete>
        );
      }

      case "select": {
        const { options, multiple, onChange, onBlur, ...selectRestProps } =
          restProps as SelectInputProps;
        const optionValues = new Set(options.map((option) => option.value)); // Get valid option values

        // Filter selected values against available options
        let selectedValues: string[];
        if (Array.isArray(value)) {
          selectedValues = value.filter((v) => optionValues.has(v));
        } else {
          const valueStr = (value || defaultValue || "") as string;
          selectedValues = valueStr
            .split(",")
            .filter(Boolean)
            .filter((v) => optionValues.has(v));
        }

        const selectedKeys = new Set(selectedValues);

        return (
          // @ts-expect-error ignore
          <Select<Option>
            {...commonProps}
            {...selectRestProps}
            ref={ref as React.Ref<HTMLSelectElement>}
            selectedKeys={selectedKeys}
            selectionMode={multiple ? "multiple" : "single"}
            onSelectionChange={(keys) => handleChange(keys)}
            onBlur={onBlur}
            classNames={{
              trigger: "min-h-unit-10 py-2",
              value: "text-small",
              innerWrapper: "py-0",
              listboxWrapper: "max-h-[400px]",
            }}
            aria-label={label || placeholder || `${type || 'select'} input`}

          >
            {options.map((option) => (
              <SelectItem key={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </Select>
        );
      }

      case "textarea": {
        const { minRows, maxRows, onChange, onBlur, ...textareaRestProps } =
          restProps as TextareaInputProps;
        return (
          <Textarea
            {...commonProps}
            // @ts-expect-error ignore
            value={value as string}
            {...textareaRestProps}
            ref={ref as React.Ref<HTMLTextAreaElement>}
            minRows={minRows}
            maxRows={maxRows}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={onBlur}
            aria-label={label || placeholder || `${type || 'textarea'} input`}

          />
        );
      }

      default: {
        const {
          startContent,
          endContent,
          onChange,
          onBlur,
          onFocus,
          ...inputRestProps
        } = restProps as TextInputProps;
        return (
          <Input
            {...commonProps}
            // @ts-expect-error ignore
            value={value as string}
            {...inputRestProps}
            ref={ref as React.Ref<HTMLInputElement>}
            type={type}
            startContent={startContent}
            endContent={endContent}
            onChange={(e) => handleChange(e.target.value)}
            onBlur={onBlur}
            onFocus={onFocus}
            aria-label={label || placeholder || `${type || 'text'} input`}
          />
        );
      }
    }
  }
);

UniTextInput.displayName = "UniTextInput";

export default UniTextInput;
