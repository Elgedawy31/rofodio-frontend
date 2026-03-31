import { type z } from "zod";
import { type procedureSchema } from "../lib/schemas/procedure.schema";

export type ProcedureSchema = z.infer<typeof procedureSchema>;

export type CommandType =
  | "CREATE_TASK"
  | "SEND_EMAIL"
  | "SEND_SMS"
  | "SEND_NOTIFICATION"
  | "ADD_TAG"
  | "REMOVE_TAG"
  | "ADD_FLAG"
  | "REMOVE_FLAG"
  | "CREATE_INVOICE"
  | "CREATE_CHARGE"
  | "CREATE_TRANSACTION"
  | "ACHIEVE_MILESTONE"
  | "REMOVE_MILESTONE"
  | "REQUEST_REVIEW"
  | "ADD_DELAY"
  | "ASSIGN_REP"
  | "ADD_MILESTONE"
  | "CHANGE_TYPE"
  | "CREATE_JOB"
  | "SET_TIMER"
  | "CHARGE_INVOICE";

export interface ProcedureCondition {
  field: string;
  operator: string;
  value?: string;
}

export interface ProcedureTrigger {
  event: string;
  conditions: ProcedureCondition[];
}

export interface ProcedureAction {
  order: number;
  command: CommandType;
  component: {
    name: string;
    props?: Record<string, unknown>;
  };
  metadata: Record<string, unknown>;
  params?: string[];
}

export interface Procedure {
  _id: string;
  id: string;
  name: string;
  description: string;
  category: "Contacts" | "Jobs" | "Invoices" | "General";
  isActive: boolean;
  triggers: ProcedureTrigger[];
  actions: ProcedureAction[];
  createdAt?: string;
  updatedAt?: string;
  status: "Active" | "Inactive" | "Pending";
  priority: "High" | "Medium" | "Low";
  assignedTo?: string;
}

export interface ProcedureHistoryItem {
  _id: string;
  procedureId: string;
  status: "success" | "error" | "pending";
  error?: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface ProcedureStats {
  total: number;
  success: number;
  error: number;
  pending: number;
  lastRun?: string;
  averageRunTime?: number;
  successRate?: number;
}

export interface ProcedureEvent {
  name: string;
  description: string;
  category: string;
  params: Array<{
    name: string;
    type: string;
    description: string;
    required?: boolean;
  }>;
}

export interface ProcedureCommand {
  name: string;
  description: string;
  category: string;
  params: Array<{
    name: string;
    type: string;
    description: string;
    required?: boolean;
    options?: Array<{
      label: string;
      value: string | number | boolean;
    }>;
  }>;
}

export interface ProcedureCategory {
  name: string;
  description: string;
  count: number;
}

export interface ProcedureValidationResult {
  isValid: boolean;
  errors?: Array<{
    path: string[];
    message: string;
  }>;
}

export interface ProcedureExecutionResult {
  success: boolean;
  error?: string;
  metadata: Record<string, unknown>;
}

export interface ProcedureResponse {
  success: boolean;
  data: Procedure;
  message?: string;
}

export interface ProceduresResponse {
  success: boolean;
  data: Procedure[];
  message?: string;
  currentPage: number;
  totalPages: number;
  totalProcedures: number;
}
