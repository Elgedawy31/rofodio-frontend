import {
  type FlowNode,
  type FlowEdge,
  type EdgeType,
  type FlowNodeData,
} from "@/types/flow.types";
import {
  type CommandType,
  COMMAND_CONFIGS,
  generateCommandId,
} from "@/pages/automation/tabs/procedures/types/commands";
import { type ProcedureSchema } from "@/lib/schemas/procedure.schema";
import { type NodePosition } from "@/types/procedure.types";

/**
 * Converts a procedure from the backend to flow canvas data
 * @param procedure The procedure data from the backend
 * @returns Flow canvas data (nodes and edges)
 */
export function procedureToFlow(procedure: ProcedureSchema): {
  nodes: FlowNode[];
  edges: FlowEdge[];
} {
  // If the procedure has flow data, use it
  if (procedure.flow?.nodes && procedure.flow.edges) {
    // Convert flow data to FlowNode and FlowEdge types
    const nodes: FlowNode[] = procedure.flow.nodes.map((node) => {
      const nodeData: FlowNodeData = {
        metadata: node.data?.metadata ? { ...node.data.metadata } : {},
        status: "idle",
        isValid: true, // Assume valid since it was saved
      };

      return {
        id: node.id,
        type: node.type as CommandType,
        position: node.position,
        positionAbsolute: node.position,
        data: nodeData,
        draggable: true,
        selectable: true,
        connectable: true,
        deletable: true,
        selected: false,
        dragging: false,
        zIndex: 1,
      };
    });

    // Define a type for the edge object in the procedure data
    interface ProcedureEdge {
      id: string;
      source: string;
      target: string;
      sourceHandle?: string;
      targetHandle?: string;
      type?: string;
      animated?: boolean;
    }

    // Map the edges from the procedure data to FlowEdge objects
    const edges: FlowEdge[] = procedure.flow.edges.map(
      (edge: ProcedureEdge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        sourceHandle: edge.sourceHandle, // Include source handle for connection point
        targetHandle: edge.targetHandle, // Include target handle for connection point
        type: (edge.type || "default") as EdgeType,
        animated: edge.animated || true,
      })
    );

    return { nodes, edges };
  }

  // If no flow data, create nodes and edges from actions
  const nodes: FlowNode[] = [];
  const edges: FlowEdge[] = [];

  // Default position for the first node
  let lastPosition: NodePosition = { x: 100, y: 100 };

  // Create nodes from actions
  procedure.actions.forEach((action, index) => {
    const nodeId = action.nodeId || generateCommandId();
    const command = action.command as CommandType;
    const config = COMMAND_CONFIGS[command];

    // Calculate position (horizontal layout)
    const position = {
      x: lastPosition.x + (index > 0 ? 300 : 0),
      y: lastPosition.y,
    };
    lastPosition = position;

    // Create node data
    const nodeData: FlowNodeData = {
      metadata: action.metadata ? { ...action.metadata } : {},
      status: "idle",
      isValid: config.fields.every(
        (field) =>
          // @ts-ignore
          !field.required || (action.metadata && action.metadata[field.name])
      ),
    };

    // Create node
    const node: FlowNode = {
      id: nodeId,
      type: command,
      position,
      positionAbsolute: position,
      data: nodeData,
      draggable: true,
      selectable: true,
      connectable: true,
      deletable: true,
      selected: false,
      dragging: false,
      zIndex: 1,
    };

    nodes.push(node);

    // Create edge to previous node
    if (index > 0) {
      const prevNodeId = nodes[index - 1].id;
      edges.push({
        id: `e${prevNodeId}-${nodeId}`,
        source: prevNodeId,
        target: nodeId,
        type: "default" as EdgeType,
        animated: true,
      });
    }
  });

  return { nodes, edges };
}

/**
 * Converts flow canvas data to a procedure for the backend
 * @param nodes Flow canvas nodes
 * @param edges Flow canvas edges
 * @param nodeOrder Order of nodes for execution
 * @param formData Form data (name, description, etc.)
 * @returns Procedure data for the backend
 */
export function flowToProcedure(
  nodes: FlowNode[],
  edges: FlowEdge[],
  nodeOrder: string[],
  formData: Partial<ProcedureSchema>
): ProcedureSchema {
  // Transform nodes into actions array
  const actions = nodeOrder.map((nodeId, index) => {
    const node = nodes.find((n) => n.id === nodeId);
    if (!node) throw new Error(`Node ${nodeId} not found`);

    return {
      order: index + 1,
      command: node.type,
      component: {
        name: node.type,
        props: {},
      },
      metadata: node.data.metadata ? { ...node.data.metadata } : {},
      params: [], // Optional params array
      nodeId: node.id, // Store node ID for reference
    };
  });

  // Prepare flow data for storage
  const flowData = {
    nodes: nodes.map((node) => ({
      id: node.id,
      type: node.type,
      position: node.position,
      data: {
        metadata: node.data.metadata ? { ...node.data.metadata } : {},
      },
    })),
    edges: edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle, // Include source handle for connection point
      targetHandle: edge.targetHandle, // Include target handle for connection point
      type: edge.type || "default",
      animated: edge.animated || true,
    })),
  };

  // Combine form data with actions and flow data
  return {
    name: formData.name || "",
    description: formData.description || "",
    // category: formData.category || "General",
    actions,
    flow: flowData,
  };
}
