import { type ReactNode } from "react";

export type CommandType =
  | "CREATE_TASK"
  | "SEND_EMAIL"
  | "SEND_SMS"
  | "ADD_TAG"
  | "REMOVE_TAG"
  | "ADD_STATUS"
  | "REMOVE_STATUS"
  | "ADD_STATUS"
  | "CREATE_CHARGE"
  | "CREATE_TRANSACTION"
  | "ASSIGN_REPRESENTATIVE"
  | "ACHIEVE_MILESTONE"
  | "REMOVE_MILESTONE"
  | "REQUEST_REVIEW"
  | "ADD_DELAY"
  | "ASSIGN_REP"
  | "ADD_MILESTONE"
  | "CHANGE_TYPE"
  | "CREATE_JOB"
  | "SET_TIMER";

export interface CommandAction {
  id: string;
  command: CommandType;
  metadata: Record<string, unknown>;
  order: number;
  component: {
    name: CommandType;
    props: Record<string, unknown>;
  };
  nodeId?: string; // Add nodeId property to CommandAction
}

export interface CommandComponentProps {
  command: CommandType;
  index?: number;
  metadata: Record<string, unknown>;
  onSave: (metadata: Record<string, unknown>) => void;
  onDelete: () => void;
  isSelected?: boolean;
  onSelect?: () => void;
  children?: ReactNode;
  nodeId?: string; // Node ID property for identification
  nodePath?: string; // Node path property for form access
}

export function generateCommandId(): string {
  return `cmd-${Math.random().toString(36).substring(2, 9)}`;
}

export interface CommandMetadata {
  // Email fields
  to?: string;
  subject?: string;
  time?: string;
  from?: "companyEmail" | "custom";
  html: string;
  senderEmail?: string;
  senderName?: string;

  // SMS fields
  phone?: string;
  message?: string;
  content?: string;

  // Task fields
  title?: string;
  description?: string;
  priority?: string;
  project?: string;
  job?: string;
  teamMembers?: string[];
  startDate?: string;
  endDate?: string;
  estimatedEndDate?: string;
  milestone?: unknown;
  dueDate?: string;
  assignee?: string;

  // Delay fields
  duration?: string;
  unit?: "minutes" | "hours" | "days";
  minutes?: number;
  hours?: number;
  days?: number;
  weeks?: number;
  months?: number;
  years?: number;

  // Tag fields
  tag?: string;
  tags?: string[];

  // Representative fields
  selectedUserFrom?: string;
  user?: string;
  representativeUser?: string;

  // Change type fields
  contactId?: string;
  status?: string;
  type?: string;

  // Job fields
  teamManager?: string;
  budget?: string;
  // milestone fields
  step?: unknown;

  // Timer fields
  timerDuration?: string;
  timerUnit?: "minutes" | "hours" | "days";
}

export interface CommandConfig {
  description: string;
  label?: string;
  fields: Array<{
    name?: keyof CommandMetadata;
    label?: string;
    type?: "text" | "textarea" | "email" | "tel" | "select";
    placeholder?: string;
    required?: boolean;
    defaultValue?: string;
    options?: Array<{ value: string; label: string }>;
  }>;
}

// TODO: Add ASSIGN_REPRESENTATIVE command
// @ts-expect-error conf err
export const COMMAND_CONFIGS: Record<CommandType, CommandConfig> = {
  SEND_EMAIL: {
    label: "Send Email",
    description: "Send an email to a contact",
    fields: [
      {
        name: "to",
        label: "To",
        required: true,
      },
      {
        name: "subject",
        label: "Subject",
        required: true,
      },
      {
        name: "from",
        label: "Send From",
        required: true,
        defaultValue: "companyEmail",
        options: [
          { value: "companyEmail", label: "Company Email" },
          { value: "contactRepresentative", label: "Contact Representative" },
          { value: "custom", label: "Custom Email" },
        ],
      },
      {
        name: "senderEmail",
        label: "Sender Email",
      },
      {
        name: "senderName",
        label: "Sender Name",
      },
      {
        name: "html",
        label: "Email Content",
        required: true,
      },
    ],
  },
  SEND_SMS: {
    label: "Send Sms",
    description: "Send an SMS to a contact",
    fields: [
      {
        name: "to",
        label: "To",
        required: true,
      },
      {
        name: "content",
        label: "Message Content",
        required: true,
      },
    ],
  },
  CREATE_TASK: {
    label: "Create Task",
    description: "Create a new task",
    fields: [
      {
        name: "title",
        label: "Title",
        required: true,
      },
      {
        name: "description",
        label: "Description",
        required: true,
      },
      {
        name: "status",
        label: "Status",
        required: true,
      },
      {
        name: "priority",
        label: "Priority",
        required: true,
      },
      {
        name: "project",
        label: "Project",
        required: true,
      },
      {
        name: "teamMembers",
        label: "Team Members",
        required: true,
      },
      {
        name: "startDate",
        label: "Start Date",
        required: true,
      },
      {
        name: "endDate",
        label: "End Date",
        required: true,
      },
      {
        name: "milestone",
        label: "Milestone",
        required: true,
      },
    ],
  },
  ADD_DELAY: {
    label: "Add Delay",
    description: "Add a delay between actions",
    fields: [
      {
        name: "minutes",
        label: "Minutes",
        required: true,
      },
      {
        name: "hours",
        label: "Hours",
        required: true,
      },
      {
        name: "days",
        label: "Days",
        required: true,
      },
      {
        name: "weeks",
        label: "Weeks",
        required: true,
      },
      {
        name: "months",
        label: "Months",
        required: true,
      },
      {
        name: "years",
        label: "Years",
        required: true,
      },
    ],
  },
  ADD_TAG: {
    label: "Add Tag",
    description: "Add a tag to a contact",
    fields: [
      {
        name: "tags",
        label: "Tag",
        required: true,
      },
    ],
  },
  REMOVE_TAG: {
    label: "Remove Tag",
    description: "Remove a tag from a contact",
    fields: [
      {
        name: "tags",
        label: "Tag",
        required: true,
      },
    ],
  },
  ADD_STATUS: {
    label: "Add Status",
    description: "Add a status to a contact",
    fields: [
      {
        name: "status",
        label: "Status",
        required: true,
      },
    ],
  },
  REMOVE_STATUS: {
    label: "Remove Status",
    description: "Remove a status from a contact",
    fields: [
      {
        name: "status",
        label: "Status",
        required: true,
      },
    ],
  },
  ASSIGN_REPRESENTATIVE: {
    label: "Assign Representative",
    description: "Assign a representative",
    fields: [
      {
        name: "selectedUserFrom",
        label: "Department",
        required: true,
      },
      {
        name: "representativeUser",
        label: "User",
        required: true,
      },
    ],
  },
  ADD_MILESTONE: {
    label: "Add Milestone",
    description: "Add a new milestone",
    fields: [
      {
        name: "milestone",
        label: "Milestone",
        required: true,
      },
    ],
  },
  ACHIEVE_MILESTONE: {
    label: "Achieve Milestone",
    description: "Mark a milestone as achieved",
    fields: [
      {
        name: "milestone",
        label: "Milestone",
        required: true,
      },
    ],
  },
  REMOVE_MILESTONE: {
    label: "Remove Milestone",
    description: "Remove a milestone",
    fields: [
      {
        name: "milestone",
        label: "Milestone",
        required: true,
      },
    ],
  },
  CHANGE_TYPE: {
    label: "Change Contact Type",
    description: "Change the type of a contact",
    fields: [
      {
        name: "contactId",
        label: "Contact",
        required: true,
      },
      {
        name: "type",
        label: "Type",
        required: true,
      },
      {
        name: "status",
        label: "Status",
        required: true,
      },
    ],
  },
  CREATE_JOB: {
    label: "Create Job",
    description: "Create a new job",
    fields: [
      {
        name: "title",
        label: "Title",
        required: true,
      },
      {
        name: "description",
        label: "Description",
        required: true,
      },
      {
        name: "project",
        label: "Project",
        required: true,
      },
      {
        name: "teamManager",
        label: "Team Manager",
        required: true,
      },
      {
        name: "teamMembers",
        label: "Team Members",
        required: true,
      },
      {
        name: "budget",
        label: "Budget",
        required: true,
      },
      {
        name: "startDate",
        label: "Start Date",
        required: true,
      },
      {
        name: "estimatedEndDate",
        label: "Estimated End Date",
        required: true,
      },
      {
        name: "milestone",
        label: "Milestone",
        required: false,
      },
    ],
  },
  SET_TIMER: {
    label: "Set Timer",
    description: "Set a timer for future actions",
    fields: [
      {
        name: "minutes",
        label: "Minutes",
        required: true,
      },
      {
        name: "hours",
        label: "Hours",
        required: true,
      },
      {
        name: "days",
        label: "Days",
        required: true,
      },
      {
        name: "weeks",
        label: "Weeks",
        required: true,
      },
      {
        name: "months",
        label: "Months",
        required: true,
      },
      {
        name: "years",
        label: "Years",
        required: true,
      },
    ],
  },
};
