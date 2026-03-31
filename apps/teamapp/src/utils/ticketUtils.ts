export const statusOptions = [
  { key: "new", label: "New", color: "warning" as const },
  { key: "InProgress", label: "In Progress", color: "danger" as const },
  { key: "Completed", label: "Completed", color: "success" as const },
];

export const priorityOptions = [
  { key: "Low", label: "Low", color: "default" as const },
  { key: "Medium", label: "Medium", color: "warning" as const },
  { key: "High", label: "High", color: "danger" as const },
];

export const getStatusColor = (
  status: string
): "default" | "warning" | "danger" | "success" => {
  const statusOption = statusOptions.find((option) => option.key === status);
  return statusOption?.color || "default";
};

export const getPriorityColor = (
  priority: string
): "default" | "warning" | "danger" | "success" => {
  const priorityOption = priorityOptions.find(
    (option) => option.key === priority
  );
  return priorityOption?.color || "default";
};
