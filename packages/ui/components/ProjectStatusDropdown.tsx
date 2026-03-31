import { Select, SelectItem } from "@heroui/react";

const ProjectStatusDropdown = ({
  label,
  options,
  value,
  onChange,
  name,
  isRequired,
  setTaskType,
}: any) => {
  const handleSelectionChange = (evt: any) => {
    const selectedValue = evt.target.value;
    onChange(selectedValue);
    if (setTaskType) setTaskType(selectedValue);
  };

  return (
    <div>
      <label className="block text-sm font-medium mb-1" htmlFor={name}>
        {label} {isRequired && <span className="text-red-500">*</span>}
      </label>

      <Select
        items={options}
        aria-labelledby={label}
        placeholder={`Select ${label}`}
        labelPlacement="outside"
        className="max-w-full bg-white dark:bg-gray-900/30 focus:ring-0 focus:ring-offset-0 dark:disabled:bg-gray-700/30 rounded-xl"
        variant="bordered"
        selectedKeys={[value]}
        radius="sm"
        onChange={handleSelectionChange}
        classNames={{
          trigger: "min-h-12",
          base: "max-w-xs",
        }}
        listboxProps={{
          itemClasses: {
            base: [
              "rounded-md",
              "text-default-500",
              "transition-opacity",
              "data-[hover=true]:text-foreground",
              "data-[hover=true]:bg-default-100",
              "dark:data-[hover=true]:bg-default-50",
              "data-[selectable=true]:focus:bg-default-50",
              "data-[pressed=true]:opacity-70",
              "data-[focus-visible=true]:ring-default-50",
            ],
          },
        }}
        popoverProps={{
          classNames: {
            base: "before:bg-default-200",
            content: "p-0 border-small border-divider bg-background",
          },
        }}
        renderValue={(items:any) => {
          return items.map((item:any) => (
            <div key={item.key} className="flex items-center gap-2">
              <div className="flex flex-col">
                {label === "Type" ? (
                  <span className="capitalize">
                    {item?.data?.display || item?.data?.type}
                  </span>
                ) : (
                  <span>{item?.data?.name}</span>
                )}
              </div>
            </div>
          ));
        }}
      >
        {(item:any) => (
          <SelectItem
            key={label === "Type" ? item?.type : item?._id}
            textValue={label === "Type" ? item?.display || item?.type : item?.name}
          >
            <div className="flex gap-2 items-center">
              <div className="flex flex-col">
                <span className="text-small capitalize">
                  {label === "Type" ? item?.display || item?.type : item?.name}
                </span>
              </div>
            </div>
          </SelectItem>
        )}
      </Select>
    </div>
  );
};

export default ProjectStatusDropdown;
