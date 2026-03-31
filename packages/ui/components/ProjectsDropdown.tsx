import  { useState } from "react";
import { Select, SelectItem } from "@heroui/react";

const ProjectsDropdown = ({
  options,
  label,
  name,
  selectedProject,
  setSelectedProject,
}:any) => {
  const handleSelectChange = (e:any) => {
    setSelectedProject(e.target.value);
    setSelectedValue(e);
  };

  const [selectedValue, setSelectedValue] = useState("");

  return (
    <div>
      <Select
        className="max-w-xs"
        label=""
        placeholder="Select a Project"
        value={selectedValue}
        onChange={handleSelectChange}
      >
        {options?.map((option:any, index:any) => (
          <SelectItem key={option._id} value={option.name}>
            {option.name}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
};

export default ProjectsDropdown;
