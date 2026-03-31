export interface StepImg {
  url: string;
  name: string;
  size: number;
}

export interface Step {
  id?: string;
  order: number;
  label: string;
  optional?: boolean;
  style: {
    icon: string;
    bgColor: string;
    color: string;
  };
  flagToAdd?: string;
  flagToRemove?: string;
  tagToAdd?: string;
  tagToRemove?: string;
  completed?: boolean;
  // UI-specific fields (not in schema but needed for display)
  shortName?: string;
  image?: StepImg | null;
  date?: string;
  activeView?: "image" | "icon";
}

interface Category {
  _id: string;
  name: string;
  description: string;
  id: string;
}

export interface Milestone {
  _id: string;
  name: string;
  category: Category;
  description?: string;
  steps: Step[];
  currentStep: number;
  createdAt: string;
  updatedAt: string;
  __v?: number;
}

export interface UniMilestoneProps {
  steps: Step[];
  currentStep?: number;
  onStepClick?: (step: Step) => void;
  onStepsReorder?: (reorderedSteps: Step[]) => void;
  isMobile: boolean;
  isTablet: boolean;
}
