import React, { useState, useEffect } from "react";
import { Avatar, Chip, Select, SelectItem, Selection } from "@heroui/react";

interface Props {
  options: Array<{
    id: string;
    name: { first: string; last: string };
    email: string;
    avatar?: string;
  }>;
  label: string;
  value: string[];
  onChange: (members: string[] | []) => void;
  isRequired?: boolean;
  isDisabled?: boolean;
}

const MultiSelectionDropdown = ({
  options,
  label,
  value,
  onChange,
  isRequired,
  isDisabled,
}: Props) => {
  const [selectAll, setSelectAll] = useState(false);
  const allOption = {
    id: "all",
    name: { first: "All", last: "" },
    email: "",
    avatar: undefined,
  };
  const extendedOptions = [allOption, ...options];

  useEffect(() => {
    setSelectAll(value.length === options.length);
  }, [value, options]);

  const handleSelectionChange = (selectedValues: Selection) => {
    if (selectedValues instanceof Set && selectedValues.has("all")) {
      if (selectAll) {
        onChange([]);
        setSelectAll(false);
      } else {
        onChange(options.map((option) => option.id));
        setSelectAll(true);
      }
    } else {
      onChange(Array.from(selectedValues).map(String));
      setSelectAll(false);
    }
  };

  return (
    <div>
      <label className="block text-sm font-medium mb-1" htmlFor={label}>
        {label} {isRequired && <span className="text-red-500">*</span>}
      </label>

      <Select
        items={extendedOptions}
        variant="bordered"
        aria-labelledby={label}
        className="max-w-full bg-white dark:bg-gray-900/30 focus:ring-0 focus:ring-offset-0 dark:disabled:bg-gray-700/30 rounded-xl"
        isMultiline={true}
        selectionMode="multiple"
        selectedKeys={new Set(value)}
        onSelectionChange={handleSelectionChange}
        placeholder="Select a user or more"
        labelPlacement="inside"
        isRequired={isRequired}
        isDisabled={isDisabled}
        radius="sm"
        classNames={{
          base: "max-w-xs",
          trigger: "min-h-12 py-2",
        }}
        renderValue={(items) => (
          <div className="flex flex-wrap gap-2">
            {items.slice(0, 3).map((item) => (
              <Chip key={item.key}>
                {item.data
                  ? `${item.data.name.first} ${item.data.name.last}`.trim()
                  : ""}
              </Chip>
            ))}
            {items.length > 3 && <Chip>...</Chip>}
          </div>
        )}
      >
        {(user) => (
          <SelectItem
            key={user.id}
            textValue={`${user.name.first} ${user.name.last}`.trim()}
          >
            <div className="flex gap-2 items-center">
              <Avatar
                alt={`${user.name.first} ${user.name.last}`.trim()}
                className="flex-shrink-0"
                size="sm"
                src={
                  user.id === "all"
                    ? undefined
                    : user.avatar || "/user-avatar.png"
                }
              />
              <div className="flex flex-col">
                <span className="text-small">
                  {`${user.name.first} ${user.name.last}`.trim()}
                </span>
                {user.id !== "all" && (
                  <span className="text-tiny text-default-400">
                    {user.email}
                  </span>
                )}
              </div>
            </div>
          </SelectItem>
        )}
      </Select>
    </div>
  );
};

export default React.memo(MultiSelectionDropdown);
