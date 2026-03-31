import React from "react";
import {
    ReactFlow,
    Background,
    MiniMap,
    useNodesState,
    useEdgesState,
    addEdge,
    type Node,
    type Edge,
    type Connection,
    type NodeChange,
    type EdgeChange,
    applyNodeChanges,
    applyEdgeChanges,
    type NodeTypes,
    type EdgeTypes,
    ConnectionMode,
    useReactFlow,
    ReactFlowProvider,
} from "@xyflow/react";
import "@/css//flow.css";
import { type FlowNode, type FlowEdge, type FlowNodeData } from "@/types/flow.types";
import { generateCommandId, type CommandType } from "@/pages/automation/tabs/procedures/types/commands";
import { CommandNode } from "./nodes/CommandNode";
import { NodeControls } from "./NodeControls";
import { CommandBar, type CommandBarOrientation, type CommandBarPosition } from "./CommandBar";
import CustomEdge from "./edges/CustomEdge";
import { Tooltip, Button, ButtonGroup } from "@heroui/react";
import { Info } from "lucide-react";
import { flowManager, type OrderingDirection } from "@/utils/flowManager";
import { TbLayoutDistributeHorizontal, TbLayoutDistributeVertical } from "react-icons/tb";

// Define canvas height as a constant for reuse
const CANVAS_HEIGHT = 800;

const defaultEdgeOptions = {
    type: "custom-edge",
    animated: true,
    style: {
        strokeWidth: 1,
        stroke: "#ddd",
    },
};

interface FlowCanvasProps {
    initialNodes?: FlowNode[];
    initialEdges?: FlowEdge[];
    onNodesChange?: (nodes: FlowNode[]) => void;
    onEdgesChange?: (edges: FlowEdge[]) => void;
    onAddNode?: (command: CommandType, nodeId: string) => void;
    onNodesUpdate?: (nodes: FlowNode[]) => void; // Prop to share nodes state
    onEdgesUpdate?: (edges: FlowEdge[]) => void; // New prop to share edges state
    readOnly?: boolean;
    commandBarOrientation?: CommandBarOrientation;
    commandBarPosition?: CommandBarPosition;
}

// This is the main component that will be exported
export function FlowCanvas(props: FlowCanvasProps) {
    return (
        <ReactFlowProvider>
            <FlowCanvasInner {...props} />
        </ReactFlowProvider>
    );
}

// This is the inner component that uses the ReactFlow hooks
function FlowCanvasInner({
    initialNodes = [],
    initialEdges = [],
    onNodesChange,
    onEdgesChange,
    onAddNode,
    onNodesUpdate,
    onEdgesUpdate,
    readOnly = false,
    commandBarOrientation = "horizontal",
    commandBarPosition = "bottom",
}: FlowCanvasProps) {
    // Reference to the ReactFlow instance to access viewport information
    const reactFlowInstance = useReactFlow();

    // Reference to the ReactFlow wrapper element
    const reactFlowWrapperRef = React.useRef<HTMLDivElement>(null);

    const nodeTypes = React.useMemo(() => {
        return {
            SEND_EMAIL: CommandNode,
            SEND_SMS: CommandNode,
            CREATE_TASK: CommandNode,
            ADD_TAG: CommandNode,
            REMOVE_TAG: CommandNode,
            ADD_STATUS: CommandNode,
            REMOVE_STATUS: CommandNode,
            CREATE_INVOICE: CommandNode,
            CREATE_CHARGE: CommandNode,
            CREATE_TRANSACTION: CommandNode,
            ASSIGN_REPRESENTATIVE: CommandNode,
            ACHIEVE_MILESTONE: CommandNode,
            REMOVE_MILESTONE: CommandNode,
            REQUEST_REVIEW: CommandNode,
            ADD_DELAY: CommandNode,
            ASSIGN_REP: CommandNode,
            ADD_MILESTONE: CommandNode,
            CHANGE_TYPE: CommandNode,
            CREATE_JOB: CommandNode,
            SET_TIMER: CommandNode,
            CHARGE_INVOICE: CommandNode,
        } as NodeTypes;
    }, []);

    const edgeTypes = React.useMemo(() => {
        return {
            "custom-edge": CustomEdge,
        } as EdgeTypes;
    }, []);

    // Ensure all nodes have the required properties
    const safeInitialNodes = initialNodes.map((node) => ({
        ...node,
        type: node.type || "SEND_SMS",
        data: {
            ...node.data,
            metadata: node.data?.metadata || {},
        },
    }));

    const [nodes, setNodes] = useNodesState<Node<FlowNodeData>>(
        safeInitialNodes.map((node) => ({
            id: node.id,
            type: node.type,
            position: node.position,
            data: node.data,
            draggable: true,
            selected: false,
            dragging: false,
            selectable: true,
            deletable: true,
            zIndex: 1,
            connectable: true,
        }))
    );

    // Track selected node state
    const [selectedNode, setSelectedNode] = React.useState<FlowNode | null>(null);

    // Track ordering direction state
    const [orderingDirection, setOrderingDirection] = React.useState<OrderingDirection>(
        flowManager.getOrderingDirection()
    );

    // Use a ref to track the previous selected node to prevent unnecessary rerenders
    const prevSelectedNodeRef = React.useRef<string | null>(null);

    // Handle ordering direction change
    const handleOrderingDirectionChange = React.useCallback((direction: OrderingDirection) => {
        setOrderingDirection(direction);
        flowManager.setOrderingDirection(direction);
    }, []);

    // Initialize edges
    const [edges, setEdges] = useEdgesState<Edge>(
        initialEdges.map((edge) => ({
            ...edge,
            type: "custom-edge",
            animated: true,
        }))
    );

    // Keep a reference to the current nodes for the handleConnect callback
    const nodesRef = React.useRef(nodes);
    React.useEffect(() => {
        nodesRef.current = nodes;
    }, [nodes]);

    // Share nodes state with parent component
    React.useEffect(() => {
        if (onNodesUpdate) {
            // Convert nodes to FlowNode type before sharing
            const flowNodes = nodes.map((node) => ({
                id: node.id,
                type: node.type as CommandType,
                position: node.position,
                data: node.data,
            })) as FlowNode[];

            onNodesUpdate(flowNodes);
        }
    }, [nodes, onNodesUpdate]);

    // Share edges state with parent component
    React.useEffect(() => {
        if (onEdgesUpdate) {
            // Convert edges to FlowEdge type before sharing
            const flowEdges = edges.map((edge) => ({
                id: edge.id,
                source: edge.source,
                target: edge.target,
                sourceHandle: edge.sourceHandle, // Include source handle
                targetHandle: edge.targetHandle, // Include target handle
                type: edge.type as string,
                animated: edge.animated,
            })) as FlowEdge[];

            onEdgesUpdate(flowEdges);
        }
    }, [edges, onEdgesUpdate]);

    const handleConnect = React.useCallback(
        (params: Connection) => {
            // console.log("Connection attempt:", params);

            if (!params.source || !params.target) {
                console.warn("Invalid connection: missing source or target", params);
                return;
            }

            // Use the current nodes from the ref
            const currentNodes = nodesRef.current;
            const sourceNode = currentNodes.find((n) => n.id === params.source);
            const targetNode = currentNodes.find((n) => n.id === params.target);
            // test
            // Additional safety checks
            if (!sourceNode) {
                console.warn(`Source node not found: ${params.source}`);
                return;
            }
            if (!targetNode) {
                console.warn(`Target node not found: ${params.target}`);
                return;
            }

            // Ensure nodes have a type
            if (!sourceNode.type) {
                console.warn(`Source node has no type: ${params.source}`);
                return;
            }
            if (!targetNode.type) {
                console.warn(`Target node has no type: ${params.target}`);
                return;
            }

            const edgeId = `e${params.source}-${params.target}`;
            // console.log(`Attempting to create edge with ID: ${edgeId}`);

            // Also check if we already have this edge (might be a duplicate connect attempt)
            const existingEdge = edges.find((e) => e.id === edgeId);
            if (existingEdge) {
                // console.log(`Edge ${edgeId} already exists, removing first`);
                // Remove the existing edge first to avoid duplicates
                setEdges((edges) => edges.filter((e) => e.id !== edgeId));
            }

            // Create the new edge with a slight delay to ensure previous operations complete
            setTimeout(() => {
                setEdges((eds) => {
                    const newEdge: Edge = {
                        ...params,
                        id: edgeId,
                        source: params.source!,
                        target: params.target!,
                        sourceHandle: params.sourceHandle, // Preserve source handle
                        targetHandle: params.targetHandle, // Preserve target handle
                        ...defaultEdgeOptions,
                    };
                    const newEdges = addEdge(newEdge, eds);
                    // console.log("Created new edge:", newEdge);
                    onEdgesChange?.(newEdges as FlowEdge[]);
                    return newEdges;
                });
            }, 10);
        },
        [edges, setEdges, onEdgesChange]
    );

    const handleNodeDelete = React.useCallback(
        (event: CustomEvent<{ nodeId: string }>) => {
            const nodeId = event.detail.nodeId;
            flowManager.removeNode(nodeId);

            setNodes((nds) => {
                const updatedNodes = nds.filter((n) => n.id !== nodeId);
                onNodesChange?.(updatedNodes as FlowNode[]);
                return updatedNodes;
            });

            setEdges((eds) => {
                // Just remove edges connected to this node
                const updatedEdges = eds.filter((e) => e.source !== nodeId && e.target !== nodeId);
                onEdgesChange?.(updatedEdges as FlowEdge[]);
                return updatedEdges;
            });

            if (selectedNode?.id === nodeId) {
                setSelectedNode(null);
                prevSelectedNodeRef.current = null;
            }
        },
        [setNodes, setEdges, onNodesChange, onEdgesChange, selectedNode]
    );

    React.useEffect(() => {
        window.addEventListener("nodeDelete", handleNodeDelete as EventListener);
        return () => {
            window.removeEventListener("nodeDelete", handleNodeDelete as EventListener);
        };
    }, [handleNodeDelete]);

    const handleNodeClick = React.useCallback(
        (_: React.MouseEvent, node: Node) => {
            if (node.type && typeof node.type === "string") {
                // Always clear the previous selected node first
                if (selectedNode && selectedNode.id !== node.id) {
                    // Save the current form values of the selected node before closing
                    const currentFormValues = document.querySelector("form");
                    if (currentFormValues) {
                        try {
                            // Find the main form in the DOM
                            const mainForm = document.querySelector("form");
                            if (mainForm) {
                                // Get the form's React instance
                                const formInstance = (mainForm as any).__reactFiber$;
                                if (formInstance) {
                                    // Find the ProcedureForm component in the fiber tree
                                    let fiber = formInstance;
                                    while (fiber && (!fiber.stateNode || !fiber.stateNode.handleNodesChange)) {
                                        fiber = fiber.return;
                                    }

                                    // If we found the ProcedureForm component
                                    if (fiber && fiber.stateNode && fiber.stateNode.handleNodesChange) {
                                        // Get the current nodes from flowManager
                                        const updatedNodes = flowManager.getNodes();
                                        // Call the handleNodesChange method to update the form data
                                        fiber.stateNode.handleNodesChange(updatedNodes);
                                    }
                                }
                            }
                        } catch (error) {
                            console.error("Failed to update parent form data on node switch:", error);
                        }
                    }

                    // Close the previous node's modal
                    setSelectedNode(null);
                }

                // Check if there's already an active node that's different from this one
                const activeNodeId = flowManager.getActiveNodeId();
                if (activeNodeId && activeNodeId !== node.id) {
                    // Save current form values of the active node
                    const activeNode = nodes.find((n) => n.id === activeNodeId);
                    if (activeNode && activeNode.data?.metadata) {
                        // Update flowManager with latest metadata before switching
                        flowManager.updateNodeMetadata(activeNodeId, activeNode.data.metadata);
                    }

                    // Force a synchronous update to ensure metadata is saved
                    try {
                        // Find any command component that might have an immediateFlushUpdates method
                        const commandForms = document.querySelectorAll("[data-command-form]");
                        if (commandForms.length > 0) {
                            for (const form of commandForms) {
                                const formInstance = (form as any).__reactFiber$;
                                if (formInstance) {
                                    let fiber = formInstance;
                                    // Look for a component with immediateFlushUpdates
                                    while (fiber) {
                                        if (fiber.stateNode && fiber.stateNode.immediateFlushUpdates) {
                                            fiber.stateNode.immediateFlushUpdates();
                                            break;
                                        }
                                        fiber = fiber.return;
                                    }
                                }
                            }
                        }
                    } catch (error) {
                        console.error("Failed to flush updates on node switch:", error);
                    }

                    // Clear the active node
                    flowManager.setActiveNodeId(null);
                }

                // Reset the previous selected node reference
                prevSelectedNodeRef.current = null;

                // Set the new selected node
                setSelectedNode(node as FlowNode);
                prevSelectedNodeRef.current = node.id;

                // Set this as the active node
                flowManager.setActiveNodeId(node.id);

                // Update nodes in a single operation - clear all active states and set only the clicked node as active
                setNodes((nds) =>
                    nds.map((n) => ({
                        ...n,
                        selected: n.id === node.id, // Only the clicked node should be selected
                        data: {
                            ...n.data,
                            isActive: n.id === node.id, // Only the clicked node should be active
                        },
                    }))
                );
            }
        },
        [setSelectedNode, nodes, setNodes, selectedNode]
    );

    const handlePaneClick = React.useCallback(() => {
        // Always clear the selected node and active state when clicking on the canvas

        // Check if there's a selected node before clearing
        if (selectedNode) {
            // Get the current form values for the selected node
            const activeNodeId = flowManager.getActiveNodeId();
            if (activeNodeId) {
                // Force update the form data with the latest metadata from flowManager
                try {
                    // First try to flush any pending updates in command components
                    try {
                        // Find any command component that might have an immediateFlushUpdates method
                        const commandForms = document.querySelectorAll("[data-command-form]");
                        if (commandForms.length > 0) {
                            for (const form of commandForms) {
                                const formInstance = (form as any).__reactFiber$;
                                if (formInstance) {
                                    let fiber = formInstance;
                                    // Look for a component with immediateFlushUpdates
                                    while (fiber) {
                                        if (fiber.stateNode && fiber.stateNode.immediateFlushUpdates) {
                                            fiber.stateNode.immediateFlushUpdates();
                                            break;
                                        }
                                        fiber = fiber.return;
                                    }
                                }
                            }
                        }
                    } catch (error) {
                        console.error("Failed to flush updates on pane click:", error);
                    }

                    // Then update the parent form
                    const mainForm = document.querySelector("form");
                    if (mainForm) {
                        // Get the form's React instance
                        const formInstance = (mainForm as any).__reactFiber$;
                        if (formInstance) {
                            // Find the ProcedureForm component in the fiber tree
                            let fiber = formInstance;
                            while (fiber && (!fiber.stateNode || !fiber.stateNode.handleNodesChange)) {
                                fiber = fiber.return;
                            }

                            // If we found the ProcedureForm component
                            if (fiber && fiber.stateNode && fiber.stateNode.handleNodesChange) {
                                // Get the current nodes from flowManager
                                const updatedNodes = flowManager.getNodes();
                                // Call the handleNodesChange method to update the form data
                                fiber.stateNode.handleNodesChange(updatedNodes);
                            }
                        }
                    }
                } catch (error) {
                    console.error("Failed to update parent form data on pane click:", error);
                }
            }
        }

        setSelectedNode(null);
        prevSelectedNodeRef.current = null;

        // Clear active state from all nodes when clicking on the pane
        setNodes((nds) =>
            nds.map((n) => ({
                ...n,
                selected: false, // Clear selection from all nodes
                data: {
                    ...n.data,
                    isActive: false, // Ensure isActive is set to false for all nodes
                },
            }))
        );

        // Clear the active node in flowManager
        flowManager.setActiveNodeId(null);
    }, [setSelectedNode, setNodes, selectedNode]);

    // Create a ref to store the timeout ID for debouncing position updates
    const positionUpdateTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

    // Create a ref to track if we're currently dragging nodes
    const isDraggingRef = React.useRef(false);

    // Optimized handleNodesChange function
    const handleNodesChange = React.useCallback(
        (changes: NodeChange[]) => {
            // Check if any of the changes are position changes during dragging
            const isDragging = changes.some((change) => change.type === "position" && change.dragging === true);

            // Update the dragging state
            isDraggingRef.current = isDragging;

            // Apply the changes to the nodes
            const updatedNodes = applyNodeChanges(changes, nodes);

            // Set the nodes with minimal processing during dragging
            if (isDragging) {
                // During dragging, just ensure the nodes have the correct type
                // but avoid unnecessary deep cloning or property setting
                const typedNodes = updatedNodes.map((node) => ({
                    ...node,
                    data: {
                        ...node.data,
                        // Ensure metadata exists but don't deep clone during dragging
                        metadata: (node.data as FlowNodeData)?.metadata || {},
                    } as FlowNodeData,
                }));

                setNodes(typedNodes);

                // Debounce position updates to flowManager during dragging
                if (positionUpdateTimeoutRef.current) {
                    clearTimeout(positionUpdateTimeoutRef.current);
                }

                // Schedule a position update after dragging stops
                positionUpdateTimeoutRef.current = setTimeout(() => {
                    // Update flowManager with the final positions
                    changes.forEach((change) => {
                        if (change.type === "position" && change.position) {
                            flowManager.updateNodePosition(change.id, change.position);
                        }
                    });

                    // Notify parent component of changes after dragging stops
                    onNodesChange?.(typedNodes as FlowNode[]);
                }, 100); // Adjust this delay as needed
            } else {
                // For non-dragging changes, ensure all node properties are set correctly
                const processedNodes = updatedNodes.map((node) => ({
                    ...node,
                    draggable: true,
                    dragging: false,
                    selectable: true,
                    deletable: true,
                    zIndex: 1,
                    connectable: true,
                    data: {
                        ...node.data,
                        metadata: (node.data as FlowNodeData)?.metadata || {},
                    } as FlowNodeData,
                }));

                // Update flowManager immediately for non-dragging changes
                changes.forEach((change) => {
                    if (change.type === "position" && change.position) {
                        flowManager.updateNodePosition(change.id, change.position);
                    }
                });

                setNodes(processedNodes);
                onNodesChange?.(processedNodes as FlowNode[]);
            }
        },
        [nodes, setNodes, onNodesChange]
    );

    // Clean up the timeout when the component unmounts
    React.useEffect(() => {
        return () => {
            if (positionUpdateTimeoutRef.current) {
                clearTimeout(positionUpdateTimeoutRef.current);
            }
        };
    }, []);

    const handleEdgesChange = React.useCallback(
        (changes: EdgeChange[]) => {
            const updatedEdges = applyEdgeChanges(changes, edges).map((edge) => ({
                ...edge,
                type: "custom-edge",
                animated: true,
            }));

            setEdges(updatedEdges);
            onEdgesChange?.(updatedEdges as FlowEdge[]);
        },
        [edges, setEdges, onEdgesChange]
    );

    const handleEdgeDelete = React.useCallback(
        (edge: Edge) => {
            // console.log(`Deleting edge ${edge.id} via handleEdgeDelete callback`);
            // Simply remove the edge from the state
            setEdges((eds) => {
                const newEdges = eds.filter((e) => e.id !== edge.id);
                onEdgesChange?.(newEdges as FlowEdge[]);
                return newEdges;
            });
        },
        [setEdges, onEdgesChange]
    );

    const handleAddNode = React.useCallback(
        (command: CommandType) => {
            const nodeId = generateCommandId();
            console.log({ nodeId })
            // Get the ReactFlow wrapper element
            const reactFlowWrapper = reactFlowWrapperRef.current;

            if (!reactFlowWrapper) {
                // Fallback to a default position if the wrapper is not available
                const newNode: FlowNode = {
                    id: nodeId,
                    type: command,
                    position: { x: 250, y: 250 },
                    data: {
                        metadata: {},
                        status: "idle",
                        isValid: true,
                    },
                };

                setNodes((nds) => {
                    const updatedNodes = [...nds, newNode];
                    onNodesChange?.(updatedNodes as FlowNode[]);
                    return updatedNodes;
                });

                if (onAddNode) {
                    onAddNode(command, nodeId); // Pass the nodeId to the callback
                }

                return;
            }

            // Get the dimensions of the ReactFlow wrapper
            const rect = reactFlowWrapper.getBoundingClientRect();

            // Calculate the center of the viewport in screen coordinates
            const centerScreenX = rect.left + rect.width / 2;
            const centerScreenY = rect.top + rect.height / 2;

            // Convert the center screen coordinates to flow coordinates
            const centerPosition = reactFlowInstance.screenToFlowPosition({
                x: centerScreenX,
                y: centerScreenY,
            });

            const newNode: FlowNode = {
                id: nodeId,
                type: command,
                position: centerPosition,
                data: {
                    metadata: {},
                    status: "idle",
                    isValid: true,
                },
            };

            setNodes((nds) => {
                const updatedNodes = [...nds, newNode];
                onNodesChange?.(updatedNodes as FlowNode[]);
                return updatedNodes;
            });

            if (onAddNode) {
                onAddNode(command, nodeId); // Pass the nodeId to the callback
            }
        },
        [setNodes, onNodesChange, onAddNode, reactFlowInstance]
    );

    // Handle node metadata updates from NodeControls
    const handleNodeChange = React.useCallback(
        (updatedNode: FlowNode) => {
            setNodes((nds) =>
                nds.map((n) =>
                    n.id === updatedNode.id
                        ? {
                            ...n,
                            data: {
                                ...n.data,
                                metadata: updatedNode.data.metadata,
                                isActive: true, // Keep the active state when updating metadata
                            },
                        }
                        : {
                            ...n,
                            data: {
                                ...n.data,
                                isActive: false, // Ensure all other nodes are inactive
                            },
                        }
                )
            );
        },
        [setNodes]
    );

    // Ensure active state is always in sync with selectedNode
    React.useEffect(() => {
        if (selectedNode) {
            // Update all nodes to ensure only the selected node is active
            setNodes((nds) =>
                nds.map((n) => ({
                    ...n,
                    selected: n.id === selectedNode.id,
                    data: {
                        ...n.data,
                        isActive: n.id === selectedNode.id,
                    },
                }))
            );

            // Also update the active node in flowManager
            flowManager.setActiveNodeId(selectedNode.id);
        }
    }, [selectedNode, setNodes]);

    // Only log nodes and edges in development mode and not on every render
    React.useEffect(() => {
        if (process.env.NODE_ENV === "development") {
            // Use a debounced function to avoid excessive logging
            const timeoutId = setTimeout(() => {
                // console.log("FlowCanvas nodes:", nodes.length);
                // console.log("FlowCanvas edges:", edges.length);
            }, 500);

            return () => clearTimeout(timeoutId);
        }
    }, [nodes.length, edges.length]);

    return (
        <div className="w-full relative" style={{ height: `${CANVAS_HEIGHT}px` }} ref={reactFlowWrapperRef}>
            {/* Order direction toggle and info tooltip */}
            <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
                {/* Direction toggle */}
                <div className="flex justify-end">
                    <ButtonGroup
                        size="sm"
                        variant="flat"
                        className="bg-background/70 dark:bg-gray-900/60 backdrop-blur-md border border-white/10 dark:border-white/5 rounded-md shadow-md">
                        <Button
                            color={orderingDirection === "vertical" ? "primary" : "default"}
                            onPress={() => handleOrderingDirectionChange("vertical")}
                            className="px-3 py-1.5 flex items-center gap-1.5">
                            <TbLayoutDistributeVertical size={16} />
                            <span className="text-xs">Vertical</span>
                        </Button>
                        <Button
                            color={orderingDirection === "horizontal" ? "primary" : "default"}
                            onPress={() => handleOrderingDirectionChange("horizontal")}
                            className="px-3 py-1.5 flex items-center gap-1.5">
                            <TbLayoutDistributeHorizontal size={16} />
                            <span className="text-xs">Horizontal</span>
                        </Button>
                    </ButtonGroup>
                </div>

                {/* Info tooltip */}
                <Tooltip
                    content={`Commands are executed strictly from ${orderingDirection === "vertical" ? "top to bottom" : "left to right"
                        }. ${orderingDirection === "vertical"
                            ? "Only the Y-coordinate (vertical position) matters for execution order."
                            : "Only the X-coordinate (horizontal position) matters for execution order."
                        }`}>
                    <div className="flex items-center gap-1 px-3 py-1.5 bg-background/70 dark:bg-gray-900/60 backdrop-blur-md border border-white/10 dark:border-white/5 rounded-md shadow-md z-0">
                        <Info size={16} className="text-primary" />
                        <span className="text-xs">
                            Arrange {orderingDirection === "vertical" ? "vertically" : "horizontally"} to set order
                        </span>
                    </div>
                </Tooltip>
            </div>

            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}
                onConnect={handleConnect}
                onNodeClick={handleNodeClick}
                onPaneClick={handlePaneClick}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                edgesFocusable={true}
                connectionMode={ConnectionMode.Strict}
                defaultEdgeOptions={defaultEdgeOptions}
                onEdgeClick={(event, edge) => {
                    // console.log("Edge clicked, deleting:", edge.id);
                    handleEdgeDelete(edge);
                }}
                fitView
                attributionPosition="bottom-right">
                <Background color="var(--colors-border)" />

                {/* <Controls
                    position="bottom-right"
                    className="!bg-background/70 dark:!bg-gray-900/60 backdrop-blur-md !border-white/10 dark:!border-white/5 !shadow-xl dark:!shadow-black/20 !rounded-lg"
                    style={{
                        paddingTop: 6,
                        paddingBottom: 6,
                        borderRadius: 12,
                        border: "1px solid",
                        gap: 6,
                    }}
                /> */}

                <MiniMap
                    position="bottom-right"
                    // className="!bg-background/50 dark:!bg-gray-900/50 backdrop-blur-md !border !border-white/10 dark:!border-white/5 !rounded-lg !shadow-lg"
                    style={{
                        height: 120,
                        width: 160,
                        borderRadius: 12,
                    }}
                    nodeColor={(node) => {
                        // Use different colors based on node types or states
                        return node.data?.status === "error"
                            ? "var(--colors-danger)"
                            : node.selected
                                ? "var(--colors-primary)"
                                : "var(--colors-secondary)";
                    }}
                // maskColor="rgba(0, 0, 0, .01)"
                />

                {!readOnly && (
                    <CommandBar
                        onSelect={handleAddNode}
                        orientation={commandBarOrientation}
                        position={commandBarPosition}
                        canvasHeight={CANVAS_HEIGHT}
                    />
                )}
            </ReactFlow>

            {selectedNode && (
                <NodeControls
                    key={`node-controls-${selectedNode.id}`} // Add a key based on node ID to force re-render
                    node={selectedNode}
                    onClose={() => {
                        setSelectedNode(null);
                        prevSelectedNodeRef.current = null;

                        // Clear active state when closing node controls
                        setNodes((nds) =>
                            nds.map((n) => ({
                                ...n,
                                selected: false, // Clear selection from all nodes
                                data: {
                                    ...n.data,
                                    isActive: false,
                                },
                            }))
                        );

                        // Clear the active node in flowManager
                        flowManager.setActiveNodeId(null);
                    }}
                    onChange={handleNodeChange}
                />
            )}
        </div>
    );
}
