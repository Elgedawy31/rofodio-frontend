import React from "react";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Button,
} from "@heroui/react";
import { MoreVertical, Edit, Trash } from "lucide-react";
import { Department } from "@rofodio/types/departments";

interface DepartmentActionsProps {
  department: Department;
  onEdit: (department: Department) => void;
  onDelete: (department: Department) => void;
}

function DepartmentActions({
  department,
  onEdit,
  onDelete,
}: DepartmentActionsProps) {
  return (
    <div className="bg">
      <Dropdown>
        <DropdownTrigger>
          <Button isIconOnly variant="light" className="text-default-400">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </DropdownTrigger>
        <DropdownMenu
          aria-label="Department Actions"
          className="bg-gray-100 dark:bg-gray-900 rounded-lg"
        >
          <DropdownItem
            key="edit"
            startContent={<Edit className="h-4 w-4" />}
            onClick={() => onEdit(department)}
          >
            Edit Department
          </DropdownItem>
          <DropdownItem
            key="delete"
            className="text-danger"
            color="danger"
            startContent={<Trash className="h-4 w-4" />}
            onClick={() => onDelete(department)}
          >
            Delete Department
          </DropdownItem>
        </DropdownMenu>
      </Dropdown>
    </div>
  );
}

export default DepartmentActions;
