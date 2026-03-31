export const statusOptions = [
  { key: 'new', label: 'New', color: 'warning' as const },
  { key: 'InProgress', label: 'In Progress', color: 'danger' as const },
  { key: 'Completed', label: 'Completed', color: 'success' as const },
];

export const priorityOptions = [
  { key: 'Low', label: 'Low', color: 'default' as const },
  { key: 'Medium', label: 'Medium', color: 'warning' as const },
  { key: 'High', label: 'High', color: 'danger' as const },
];

export const getStatusColor = (status: string): 'default' | 'warning' | 'danger' | 'success' => {
  const statusOption = statusOptions.find(option => option.key === status);
  return statusOption?.color || 'default';
};

export const getPriorityColor = (priority: string): 'default' | 'warning' | 'danger' | 'success' => {
  const priorityOption = priorityOptions.find(option => option.key === priority);
  return priorityOption?.color || 'default';
};

export const scopeOptions = [
  { key: 'local', label: 'Local', color: 'warning' as const },
  { key: 'global', label: 'Global', color: 'success' as const },
];

export const getScopeColor = (scope: 'local' | 'global' | undefined): 'default' | 'warning' | 'danger' | 'success' => {
  const scopeOption = scopeOptions.find(option => option.key === scope);
  return scopeOption?.color || 'warning'; // Default to warning (local) if scope is undefined
};

export const getScopeLabel = (scope: 'local' | 'global' | undefined): string => {
  const scopeOption = scopeOptions.find(option => option.key === scope);
  return scopeOption?.label || 'Local'; // Default to Local if scope is undefined
};
