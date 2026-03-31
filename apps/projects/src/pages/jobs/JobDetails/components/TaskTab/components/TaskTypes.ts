// Task status type
export type TaskStatus = 'pending' | 'inProgress' | 'completed';

// Task priority type
export type TaskPriority = 'low' | 'medium' | 'high';

// Team member type
export interface TeamMember {
  id: string;
  name: string;
  jobTitle: string;
  email: string;
  imageUrl: string;
}

// Task input form data type
export interface TaskInputs {
  title: string;
  job: string;
  description: string;
  startDate: string;
  endDate: string;
  members: string[];
  status: TaskStatus;
  priority: TaskPriority;
}

// Task display data type
export interface Task {
  title: string;
  job: string;
  description: string;
  date: string;
  members: string[];
  priority: TaskPriority;
  status: TaskStatus;
}

// Props for AddTask component
export interface AddTaskProps {
  isOpen: boolean;
  onOpenChange: () => void;
  onClose: () => void;
  onSubmit: (data: TaskInputs) => void;
  title?: string;
}