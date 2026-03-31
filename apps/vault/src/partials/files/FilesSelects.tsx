import { Select, SelectItem } from "@heroui/react";
import { useState } from "react";

// Define the type for select options
export type SelectOption = {
  key: string;
  label: string;
};

// Define the type for select values
export type SelectValues = {
  [key: string]: string | undefined;
};

// Define the type for select configurations
export type SelectConfig = {
  placeholder: string;
  options: SelectOption[];
  name: string;
  className?: string;
};

// Define the props for the FilesSelects component
export type FilesSelectsProps = {
  selects: SelectConfig[];
  className?: string;
  onChange?: (values: SelectValues) => void;
  initialValues?: SelectValues;
};

// FilesSelects component implementation
export default function FilesSelects({ 
  selects = [],
  className = "",
  onChange,
  initialValues = {}
}: Partial<FilesSelectsProps>) {
  const [values, setValues] = useState<SelectValues>(initialValues);

  const handleSelectChange = (event: React.ChangeEvent<HTMLSelectElement>, name: string) => {
    const newValues = {
      ...values,
      [name]: event.target.value
    };
    
    setValues(newValues);
    
    // Call the onChange prop with all current values
    if (onChange) {
      onChange(newValues);
    }
  };

  return (
    <div className={`w-full flex flex-wrap gap-4 ${className}`}>
      {selects.map((select, index) => (
        <Select
          key={index}
          className={`max-w-36 sm:flex-1 ${select.className || ""}`}
          radius="full"
          variant="bordered"
          labelPlacement={"outside-left"}
          placeholder={select.placeholder}
          onChange={(e) => handleSelectChange(e, select.name)}
          value={values[select.name]}
        >
          {select.options.map((option) => (
            <SelectItem key={option.key}>{option.label}</SelectItem>
          ))}
        </Select>
      ))}
    </div>
  );
}
