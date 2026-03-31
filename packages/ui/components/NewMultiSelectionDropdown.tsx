import React from "react";
import Select from "react-select";
import { Check, X } from "lucide-react";

const NewMultiSelectionDropdown = ({
  label,
  options,
  value,
  onChange,
  isRequired,
  isDisabled,
}: any) => {
  const [selectAll, setSelectAll] = React.useState(false);
  const allOption = { id: "all", name: { first: "All", last: "" }, email: "" };
  const extendedOptions = [allOption, ...options];

  React.useEffect(() => {
    setSelectAll(value?.length === options?.length);
  }, [value, options]);

  const handleChange = (selected: any) => {
    const selectedValues = selected?.map((option: any) => option.value) || [];
    if (selectedValues.includes("all")) {
      if (selectAll) {
        onChange([]);
        setSelectAll(false);
      } else {
        onChange(options.map((option: any) => option.id));
        setSelectAll(true);
      }
    } else {
      onChange(selectedValues);
      setSelectAll(false);
    }
  };
  // Custom styles for react-select
  const customStyles = {
    control: (base: any, state: any) => ({
      ...base,
      background: "var(--select-background, #fff)",
      borderColor: "var(--select-border, #e2e8f0)",
      "&:hover": {
        borderColor: "var(--select-border-hover, #cbd5e1)",
      },
      boxShadow: state.isFocused
        ? "0 0 0 1px var(--select-focus, #3b82f6)"
        : "none",
      minHeight: "42px",
    }),
    menu: (base: any) => ({
      ...base,
      background: "var(--select-menu-background, #fff)",
      border: "1px solid var(--select-border, #e2e8f0)",
      boxShadow:
        "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    }),
    option: () => ({}), // Remove default styling since we're using custom Option component
    valueContainer: (base: any) => ({
      ...base,
      padding: "2px 8px",
    }),
    placeholder: (base: any) => ({
      ...base,
      color: "var(--select-placeholder, #94a3b8)",
    }),
    singleValue: (base: any) => ({
      ...base,
      color: "var(--select-text, #1e293b)",
    }),
  };

  const [isFocused, setIsFocused] = React.useState(false);

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium mb-1">
        {label} {isRequired && <span className="text-red-500">*</span>}
      </label>
      <div>
        <style>
          {`
            :root {
              --select-background: #fff;
              --select-border: #e2e8f0;
              --select-border-hover: #cbd5e1;
              --select-focus: #3b82f6;
              --select-menu-background: #fff;
              --select-text: #1e293b;
              --select-placeholder: #94a3b8;
              --select-selected: #3b82f6;
              --select-selected-text: #fff;
              --select-hover: #f8fafc;
            }

            .dark {
              --select-background: rgba(17, 24, 39, 0.7);
              --select-border: rgba(75, 85, 99, 0.4);
              --select-border-hover: rgba(75, 85, 99, 0.6);
              --select-focus: #4f46e5;
              --select-menu-background: rgb(17, 24, 39);
              --select-text: #e5e7eb;
              --select-placeholder: #6b7280;
              --select-selected: #4f46e5;
              --select-selected-text: #fff;
              --select-hover: rgba(55, 65, 81, 0.7);
            }

            .select__value-container {
              cursor: text;
              display: flex;
              flex-wrap: wrap;
              position: relative;
              box-sizing: border-box;
              flex: 1;
              padding: 2px 8px;
              overflow: hidden;
            }
          `}
        </style>
        <Select
          isMulti
          isDisabled={isDisabled}
          options={extendedOptions?.map((user) => ({
            value: user.id,
            label: `${user.name.first} ${user.name.last}`,
            user: user,
          }))}
          value={value?.map((userId: any) => {
            const user = options?.find((u: any) => u.id === userId);
            return user
              ? {
                value: user.id,
                label: `${user.name.first} ${user.name.last}`,
                user: user,
              }
              : null;
          })}
          onChange={handleChange}
          styles={customStyles}
          className="basic-multi-select"
          classNamePrefix="select"
          placeholder="Select a user or more"
          components={{
            MultiValue: () => null,
            Option: ({ children, ...props }: any) => {
              const { data } = props;
              return (
                <div
                  {...props.innerProps}
                  className={`
                  flex items-center gap-2 px-3 py-2 cursor-pointer
                  ${props.isFocused ? "bg-gray-100 dark:bg-gray-700/50" : ""}
                  ${props.isSelected
                      ? "bg-primary-50 dark:bg-primary-900/20"
                      : ""
                    }
                `}
                >
                  {data.user.id === "all" ? (
                    <div className="w-6 h-6 rounded-md flex items-center justify-center bg-primary-100 dark:bg-primary-500/20">
                      <Check className="w-4 h-4 text-primary-600 dark:text-primary-300" />
                    </div>
                  ) : data.user.avatar ? (
                    <img
                      src={data.user.avatar}
                      onError={(e) => ((e.target as HTMLImageElement).src = "https://www.gravatar.com/avatar/?d=mp")}
                      alt={data.label}
                      className="w-6 h-6 rounded-full"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-sm bg-primary-500">
                      {data.user.name.first[0].toUpperCase()}
                      {data.user.name.last[0].toUpperCase()}
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="text-sm text-gray-900 dark:text-gray-100">
                      {data.label}
                    </span>
                    {data.user.id !== "all" && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {data.user.email}
                      </span>
                    )}
                  </div>
                </div>
              );
            },
            Input: (props: any) => (
              <div style={{ flex: 1 }}>
                <input
                  {...props}
                  onFocus={(e) => {
                    setIsFocused(true);
                    props.onFocus?.(e);
                  }}
                  onBlur={(e) => {
                    setIsFocused(false);
                    props.onBlur?.(e);
                  }}
                  className="bg-transparent border-none outline-none text-sm text-gray-700 dark:text-gray-300 w-full"
                />
              </div>
            ),
            ValueContainer: ({ children, ...props }: any) => (
              <div {...props} className="select__value-container">
                {value?.length > 0 && !isFocused && (
                  <div className="flex items-center gap-1.5 mr-2">
                    <span className="inline-flex items-center justify-center bg-primary-100 dark:bg-primary-500/20 text-primary-700 dark:text-primary-300 text-xs font-medium rounded-full w-5 h-5">
                      {value.length}
                    </span>
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Selected Members
                    </span>
                  </div>
                )}
                {children}
              </div>
            ),
          }}
        />
        <div className="flex flex-wrap gap-2 mt-2">
          {value?.map((userId: any) => {
            const user = options?.find((u: any) => u.id === userId);
            if (!user) return null;
            return (
              <div
                key={userId}
                className="flex items-center gap-2 bg-white dark:bg-gray-600 px-3 py-1.5 rounded-full shadow-sm"
              >
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    onError={(e) => ((e.target as HTMLImageElement).src = "https://www.gravatar.com/avatar/?d=mp")}
                    alt={`${user.name.first} ${user.name.last}`}
                    className="w-6 h-6 rounded-full"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-sm bg-primary-500">
                    {user.name.first[0].toUpperCase()}
                    {user.name.last[0].toUpperCase()}
                  </div>
                )}
                <span className="text-sm dark:text-white">
                  {`${user.name.first} ${user.name.last}`}
                </span>
                <X
                  className="w-4 h-4 cursor-pointer text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                  onClick={() => onChange(value.filter((id: any) => id !== userId))}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default NewMultiSelectionDropdown;
