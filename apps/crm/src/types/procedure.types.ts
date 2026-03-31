import { type CommandType } from "@/pages/automation/tabs/procedures/types/commands";
import { type FlowNode, type FlowEdge } from "./flow.types";
import { BaseResponse } from "./response.types";

export interface Procedure {
  id: string;
  _id: string;
  name: string;
  description?: string;
  category: string;
  orderingDirection: "vertical" | "horizontal";
  flow: {
    nodes: FlowNode[];
    edges: FlowEdge[];
  };
  createdBy: {
    name: {
      first: string;
      last: string;
    };
    _id: string;
    email: string;
    role: string;
    fullName: string;
    id: string;
  };
  createdAt: string;
  updatedAt: string;
}

export type ProcedureResponse = BaseResponse<Procedure>;
export type ProceduresResponse = BaseResponse<Procedure[]>;

// Core action type
export interface ProcedureAction {
  id: string;
  command: CommandType;
  metadata: Record<string, unknown>;
  component: {
    name: CommandType;
    props: Record<string, unknown>;
  };
}

// Node position type
export interface NodePosition {
  x: number;
  y: number;
}

// Flow state type
export interface FlowState {
  nodes: FlowNode[];
  edges: FlowEdge[];
  positions: Record<string, NodePosition>;
  deletedIds: Set<string>;
}

// Flow operations type
export interface FlowOperations {
  addNode: (command: CommandType) => void;
  removeNode: (nodeId: string) => void;
  updateNodePosition: (nodeId: string, position: NodePosition) => void;
  addEdge: (edge: FlowEdge) => void;
  removeEdge: (edgeId: string) => void;
  swapNodes: (fromId: string, toId: string) => void;
}

// Node validation type
export interface NodeValidation {
  isValid: boolean;
  messages: string[];
}

// Node metadata type
export interface NodeMetadata {
  metadata: Record<string, unknown>;
  status: "idle" | "running" | "error" | "success";
  validation: NodeValidation;
}
