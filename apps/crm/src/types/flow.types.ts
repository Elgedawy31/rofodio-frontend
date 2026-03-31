import { type CommandType } from "@/pages/automation/tabs/procedures/types/commands";
import { type Node, type XYPosition } from "@xyflow/react";

export type FlowNodeData = {
  metadata: Record<string, unknown>;
  params?: string[];
  status?: "idle" | "running" | "error" | "success";
  isValid?: boolean;
  validationMessages?: string[];
  isActive?: boolean; // Added for node selection state
};

export type FlowNode = Node<FlowNodeData> & {
  type: CommandType;
  position: XYPosition;
  positionAbsolute?: XYPosition;
  draggable?: boolean;
  selectable?: boolean;
  connectable?: boolean;
  deletable?: boolean;
  selected?: boolean;
  dragging?: boolean;
  zIndex?: number;
  width?: number;
  height?: number;
};

export type EdgeType = "default" | "condition" | "parameter" | "error";

export type FlowEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string; // Added to store the source connection point
  targetHandle?: string; // Added to store the target connection point
  type?: EdgeType;
  animated?: boolean;
  style?: React.CSSProperties;
  label?: string;
  labelStyle?: React.CSSProperties;
  labelBgStyle?: React.CSSProperties;
};

export type NodeStyles = {
  base: React.CSSProperties;
  states: {
    selected: React.CSSProperties;
    error: React.CSSProperties;
    running: React.CSSProperties;
    completed: React.CSSProperties;
  };
};

export type EdgeStyles = {
  default: {
    stroke: string;
    strokeWidth: number;
    animated: boolean;
  };
  parameter: {
    stroke: string;
    strokeDasharray: string;
    animated: boolean;
  };
  condition: {
    stroke: string;
    strokeDasharray: string;
    animated: boolean;
  };
  error: {
    stroke: string;
    strokeWidth: number;
    animated: boolean;
  };
};

export type ValidationRule = {
  type: "error" | "warning";
  check: (node: FlowNode, flow: { nodes: FlowNode[]; edges: FlowEdge[] }) => boolean;
  message: string;
};

export type ParameterSource = {
  type: "previous" | "global" | "input";
  nodeId?: string; // for "previous" type
  field: string;
  path: string[];
};

export const defaultNodeStyles: NodeStyles = {
  base: {
    width: "300px",
    minHeight: "150px",
    background: "white",
    borderWidth: "2px",
    borderStyle: "solid",
    borderColor: "var(--heroui-colors-border)",
    borderRadius: "8px",
    padding: "16px",
  },
  states: {
    selected: { borderColor: "var(--heroui-colors-primary)" },
    error: { borderColor: "var(--heroui-colors-danger)" },
    running: { borderColor: "var(--heroui-colors-warning)" },
    completed: { borderColor: "var(--heroui-colors-success)" },
  },
};

export const defaultEdgeStyles: EdgeStyles = {
  default: {
    stroke: "#888",
    strokeWidth: 2,
    animated: true,
  },
  parameter: {
    stroke: "#aaa",
    strokeDasharray: "3,3",
    animated: false,
  },
  condition: {
    stroke: "#666",
    strokeDasharray: "5,5",
    animated: true,
  },
  error: {
    stroke: "#f31260",
    strokeWidth: 2,
    animated: true,
  },
};
