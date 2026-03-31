import { type FlowNode, type FlowEdge } from "@/types/flow.types";
import { type NodePosition, type FlowState } from "@/types/procedure.types";
import { type CommandType, COMMAND_CONFIGS } from "@/pages/automation/tabs/procedures/types/commands";
import { logger } from "./logger";

// Define the ordering direction type
export type OrderingDirection = "vertical" | "horizontal";

export class FlowManager {
  private state: FlowState;
  private activeNodeId: string | null = null; // Track the currently active node modal
  private orderingDirection: OrderingDirection = "vertical"; // Default to vertical ordering

  constructor() {
    this.state = {
      nodes: [],
      edges: [],
      positions: {},
      deletedIds: new Set(),
    };
  }

  // Get and set ordering direction
  getOrderingDirection = (): OrderingDirection => this.orderingDirection;
  setOrderingDirection = (direction: OrderingDirection): void => {
    this.orderingDirection = direction;
  };

  // Get and set active node ID (for modal handling)
  getActiveNodeId = (): string | null => this.activeNodeId;
  setActiveNodeId = (nodeId: string | null): void => {
    this.activeNodeId = nodeId;
  };

  // State getters
  getNodes = (): FlowNode[] => this.state.nodes;
  getEdges = (): FlowEdge[] => this.state.edges;
  getPositions = (): Record<string, NodePosition> => this.state.positions;
  isDeleted = (nodeId: string): boolean => this.state.deletedIds.has(nodeId);

  // Node operations
  createNode = (id: string, command: CommandType, position: NodePosition): FlowNode => {
    const config = COMMAND_CONFIGS[command];

    // Get required fields for validation
    const requiredFields = config.fields.filter((field) => field.required);

    // Create default metadata based on command type
    let defaultMetadata: Record<string, unknown> = {};

    // Special handling for ADD_DELAY to provide default values
    if (command === "ADD_DELAY") {
      defaultMetadata = {
        minutes: 0,
        hours: 0,
        days: 1,
        weeks: 0,
        months: 0,
        years: 0,
      };
    }

    return {
      id,
      type: command,
      position,
      positionAbsolute: position,
      draggable: true,
      selected: false,
      dragging: false,
      selectable: true,
      deletable: true,
      zIndex: 1,
      connectable: true,
      width: 300,
      height: 150,
      data: {
        metadata: defaultMetadata,
        status: "idle",
        isValid: requiredFields.length === 0 || command === "ADD_DELAY", // ADD_DELAY is valid with defaults
        validationMessages: command === "ADD_DELAY" ? [] : requiredFields.map((field) => `${field.label} is required`),
      },
    };
  };

  calculateNewNodePosition = (): NodePosition => {
    if (this.state.nodes.length === 0) {
      return { x: 100, y: 100 };
    }

    const lastNode = this.state.nodes[this.state.nodes.length - 1];
    const lastPosition = this.state.positions[lastNode.id] || lastNode.position;
    return { x: lastPosition.x + 300, y: lastPosition.y };
  };

  addNode = (id: string, command: CommandType): void => {
    const position = this.calculateNewNodePosition();
    const newNode = this.createNode(id, command, position);

    // Add node
    this.state.nodes.push(newNode);
    this.state.positions[id] = position;

    // // Add edge to previous node if exists
    // if (this.state.nodes.length > 1) {
    //   const previousNode = this.state.nodes[this.state.nodes.length - 2];
    //   this.addEdge({
    //     id: `e${previousNode.id}-${id}`,
    //     source: previousNode.id,
    //     targetHandle: "left-source",
    //     sourceHandle: "tob-target",
    //     target: id,
    //     type: "default",
    //     animated: true,
    //   });
    // }
  };

  removeNode = (nodeId: string): void => {
    // Add to deleted set
    this.state.deletedIds.add(nodeId);

    // Remove node
    this.state.nodes = this.state.nodes.filter((node) => node.id !== nodeId);

    // Remove edges
    this.state.edges = this.state.edges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId);

    // Remove position
    delete this.state.positions[nodeId];
  };

  updateNodePosition = (nodeId: string, position: NodePosition): void => {
    // Update node
    const node = this.state.nodes.find((n) => n.id === nodeId);
    if (node) {
      node.position = position;
      node.positionAbsolute = position;
    }

    // Store position
    this.state.positions[nodeId] = position;
  };

  // Method to update node metadata - optimized to avoid deep cloning for better performance
  updateNodeMetadata = (nodeId: string, metadata: Record<string, unknown>): boolean => {
    try {
      // Check if nodeId is defined
      if (!nodeId) {
        console.warn("FlowManager: Attempted to update metadata with undefined nodeId");
        return false;
      }

      // Only log in development mode
      if (process.env.NODE_ENV === "development") {
        // console.log(`FlowManager: Updating metadata for node ${nodeId}`);
      }

      const node = this.state.nodes.find((n) => n.id === nodeId);
      console.log(JSON.stringify(this.state.nodes, null, 2));
      if (node) {
        // Create a shallow copy of the metadata object instead of deep cloning
        // This is more efficient while still avoiding direct reference issues
        const metadataCopy = { ...metadata };

        node.data = {
          ...node.data,
          metadata: metadataCopy,
        };

        // Validate the node metadata after updating
        this.validateNodeMetadata(nodeId);

        // Only log in development mode
        if (process.env.NODE_ENV === "development") {
          // console.log(`FlowManager: Updated node ${nodeId} with metadata`);
        }

        return true;
      } else {
        console.warn(`FlowManager: Could not find node ${nodeId} to update metadata`);
        return false;
      }
    } catch (error) {
      console.error(`FlowManager: Error updating metadata for node ${nodeId}:`, error);
      return false;
    }
  };

  // Method to get node metadata
  getNodeMetadata = (nodeId: string): Record<string, unknown> | null => {
    const node = this.state.nodes.find((n) => n.id === nodeId);
    return node?.data?.metadata || null;
  };

  validateNodeMetadata = (nodeId: string): { isValid: boolean; validationMessages: string[] } => {
    const node = this.state.nodes.find((n) => n.id === nodeId);
    if (!node) return { isValid: true, validationMessages: [] };

    const commandType = node.type as CommandType;
    const config = COMMAND_CONFIGS[commandType];
    if (!config) return { isValid: true, validationMessages: [] };

    // Only log in development mode and with less verbosity
    const isDev = process.env.NODE_ENV === "development";
    if (isDev) {
      console.log(`Validating node ${nodeId} (${commandType})`);
    }

    const metadata = node.data?.metadata || {};
    const requiredFields = config.fields.filter((field) => field.required);

    // If no required fields, the node is valid
    if (requiredFields.length === 0) {
      if (node.data) {
        node.data.isValid = true;
        node.data.validationMessages = [];
      }
      return { isValid: true, validationMessages: [] };
    }

    const validationMessages: string[] = [];
    let isValid = true;

    // Check each required field - optimized to reduce unnecessary operations
    for (const field of requiredFields) {
      const fieldName = field.name as string;
      const fieldValue = metadata[fieldName];
      console.log(`Validating field ${fieldName} with value:`, fieldValue);
      //   logger.info(`Validating field ${fieldName} with value:`, fieldValue);

      // Combine all validation checks in a single condition
      // Consider any non-empty string as valid, including parameter values like {{name.first}}
      const isEmpty =
        fieldValue === undefined ||
        fieldValue === null ||
        fieldValue === "" ||
        (Array.isArray(fieldValue) && fieldValue.length === 0);

      if (isEmpty) {
        isValid = false;
        validationMessages.push(`${field.label} is required`);
      }
    }

    // Only log validation results in development mode
    if (isDev && !isValid) {
      console.log(`Validation failed for node ${nodeId}: ${validationMessages.join(", ")}`, { metadata });
    }

    // Update the node's isValid property
    if (node.data) {
      node.data.isValid = isValid;
      node.data.validationMessages = validationMessages;
    }

    return { isValid, validationMessages };
  };

  // Method to validate all nodes
  validateAllNodes = (): { isValid: boolean; invalidNodes: FlowNode[] } => {
    const invalidNodes: FlowNode[] = [];

    // Validate each node
    for (const node of this.state.nodes) {
      const { isValid } = this.validateNodeMetadata(node.id);
      if (!isValid) {
        invalidNodes.push(node);
      }
    }

    return { isValid: invalidNodes.length === 0, invalidNodes };
  };
  // Edge operations
  addEdge = (edge: FlowEdge): void => {
    this.state.edges.push(edge);
  };

  removeEdge = (edgeId: string): void => {
    this.state.edges = this.state.edges.filter((edge) => edge.id !== edgeId);
  };

  // Node order operations based on visual positions
  getNodeOrder = (): string[] => {
    // Sort nodes based on their visual position according to the ordering direction
    const orderedNodes = [...this.state.nodes].sort((a, b) => {
      // Get positions
      const posA = a.position || { x: 0, y: 0 };
      const posB = b.position || { x: 0, y: 0 };

      if (this.orderingDirection === "vertical") {
        // Vertical ordering: strictly top to bottom based on y-coordinate only
        return posA.y - posB.y; // Top to bottom
      } else {
        // Horizontal ordering: strictly left to right based on x-coordinate only
        return posA.x - posB.x; // Left to right
      }
    });
    // Return the ordered node IDs
    return orderedNodes.map((node) => node.id);
  };

  // Method to update node metadata with its current order
  updateNodeOrderFromPosition = (): void => {
    // Get the current order based on positions
    const nodeOrder = this.getNodeOrder();

    // Update each node's metadata with its order
    nodeOrder.forEach((nodeId, index) => {
      const node = this.state.nodes.find((n) => n.id === nodeId);
      if (node) {
        // Ensure node has data and metadata
        if (!node.data) {
          node.data = { metadata: { order: index + 1 } };
        } else if (!node.data.metadata) {
          node.data.metadata = { order: index + 1 };
        } else {
          node.data.metadata.order = index + 1;
        }
      }
    });

    // Only log in development mode
    if (process.env.NODE_ENV === "development") {
      // console.log("Node ordering:", this.orderingDirection);
      // console.log(
      //   "Ordered nodes:",
      //   orderedNodes.map((node) => ({
      //     id: node.id,
      //     type: node.type,
      //     position: node.position,
      //   }))
      // );
    }
  };

  swapNodes = (fromId: string, toId: string): void => {
    const fromNode = this.state.nodes.find((n) => n.id === fromId);
    const toNode = this.state.nodes.find((n) => n.id === toId);

    if (!fromNode || !toNode) return;

    // Swap positions
    const fromPos = { ...fromNode.position };
    const toPos = { ...toNode.position };

    this.updateNodePosition(fromId, toPos);
    this.updateNodePosition(toId, fromPos);

    // Update edges
    this.state.edges = this.state.edges.map((edge) => {
      if (edge.source === fromId) return { ...edge, source: toId };
      if (edge.source === toId) return { ...edge, source: fromId };
      if (edge.target === fromId) return { ...edge, target: toId };
      if (edge.target === toId) return { ...edge, target: fromId };
      return edge;
    });
  };

  // State operations
  getState = (): FlowState => ({
    nodes: [...this.state.nodes],
    edges: [...this.state.edges],
    positions: { ...this.state.positions },
    deletedIds: new Set(this.state.deletedIds),
  });

  setState = (newState: FlowState): void => {
    this.state = {
      nodes: [...newState.nodes],
      edges: [...newState.edges],
      positions: { ...newState.positions },
      deletedIds: new Set(newState.deletedIds),
    };
  };
  resetState = (): void => {
    this.state = {
      nodes: [],
      edges: [],
      positions: {},
      deletedIds: new Set(),
    };
  };
}

// Create a factory function instead of a singleton
let _instance: FlowManager | null = null;
export function getFlowManager(): FlowManager {
  if (!_instance) {
    _instance = new FlowManager();
  }
  return _instance;
}

// For backwards compatibility - using a getter function ensures React context is preserved
export const flowManager = /*@__PURE__*/ new Proxy({} as FlowManager, {
  get: (_target, prop) => {
    return getFlowManager()[prop as keyof FlowManager];
  },
});
