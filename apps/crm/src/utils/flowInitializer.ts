import { flowManager } from "./flowManager";
import { procedureToFlow } from "./procedureUtils";
import { type ProcedureSchema } from "@/lib/schemas/procedure.schema";

/**
 * Initializes the flow manager with data from a procedure
 * @param procedure The procedure data from the backend
 */
export function initializeFlowFromProcedure(procedure: ProcedureSchema): void {
  // Reset flow manager state
  flowManager.setState({
    nodes: [],
    edges: [],
    positions: {},
    deletedIds: new Set(),
  });

  // Convert procedure to flow data
  const { nodes, edges } = procedureToFlow(procedure);

  // Directly set the nodes and edges in the flow manager state
  const flowState = {
    nodes: [...nodes],
    edges: [...edges],
    positions: nodes.reduce(
      (acc, node) => {
        acc[node.id] = node.position;
        return acc;
      },
      {} as Record<string, { x: number; y: number }>
    ),
    deletedIds: new Set<string>(),
  };

  // Set the state directly
  flowManager.setState(flowState);

  // Set the ordering direction if it exists in the procedure data
  if (procedure.orderingDirection) {
    flowManager.setOrderingDirection(procedure.orderingDirection);
    // logger.log("Ordering direction set to:", procedure.orderingDirection);
  }

  // logger.log("Flow initialized from procedure:", procedure.name);
  // logger.log("Nodes:", flowManager.getNodes());
  // logger.log("Edges:", flowManager.getEdges());
}

/**
 * Creates a new procedure with default values
 * @returns A new procedure with default values
 */
export function createDefaultProcedure(): ProcedureSchema {
  return {
    name: "",
    description: "",
    // category: "General",
    actions: [],
    flow: {
      nodes: [],
      edges: [],
    },
    orderingDirection: "vertical", // Default to vertical ordering
  };
}
