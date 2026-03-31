import React, { createContext, useContext, useState, useCallback } from "react";
import { type CommandType } from "@/pages/automation/tabs/procedures/types/commands";
import { type FlowNode, type FlowEdge } from "@/types/flow.types";
import { type NodePosition, type ProcedureAction } from "@/types/procedure.types";
import { flowManager } from "@/utils/flowManager";
import { generateCommandId } from "@/pages/automation/tabs/procedures/types/commands";

interface ProcedureContextType {
    // Action management
    actionFields: ProcedureAction[];
    handleCommandSelect: (command: CommandType, nodeId?: string) => void; // Updated to accept nodeId
    handleCommandEdit: (index: number) => void;
    handleCommandSave: (index: number, metadata: Record<string, unknown>) => void;
    removeAction: (index: number) => void;
    moveAction: (from: number, to: number) => void;

    // Flow state
    flowNodes: FlowNode[];
    flowEdges: FlowEdge[];
    updateNodePosition: (nodeId: string, position: NodePosition) => void;
    addEdge: (edge: FlowEdge) => void;
    removeEdge: (edgeId: string) => void;

    // UI state
    selectedCommandIndex: number | null;
    lastFocusedInput: HTMLInputElement | HTMLTextAreaElement | null;
    setLastFocusedInput: (input: HTMLInputElement | HTMLTextAreaElement | null) => void;
}

const ProcedureContext = createContext<ProcedureContextType | undefined>(undefined);

export function ProcedureProvider({ children }: { children: React.ReactNode }) {
    // UI State
    const [selectedCommandIndex, setSelectedCommandIndex] = useState<number | null>(null);
    const [lastFocusedInput, setLastFocusedInput] = useState<HTMLInputElement | HTMLTextAreaElement | null>(null);

    // Action State
    const [actionFields, setActionFields] = useState<ProcedureAction[]>([]);

    // Flow State Management
    const [flowState, setFlowState] = useState(() => flowManager.getState());

    // Update local state when flow state changes
    const updateFlowState = useCallback(() => {
        const newState = flowManager.getState();
        setFlowState(newState);
    }, []);

    // Command Operations
    const handleCommandSelect = useCallback(
        (command: CommandType, nodeId?: string) => {
            // Use the provided nodeId if available, otherwise generate a new one
            const actionId = nodeId || generateCommandId();

            const newAction: ProcedureAction = {
                id: actionId,
                command,
                metadata: {},
                component: {
                    name: command,
                    props: {},
                },
            };

            // Add node to flow
            flowManager.addNode(actionId, command);
            updateFlowState();

            // Update action fields
            setActionFields((prev) => [...prev, newAction]);
        },
        [updateFlowState]
    );

    const handleCommandEdit = useCallback((index: number) => {
        setSelectedCommandIndex((prev) => (prev === index ? null : index));
    }, []);

    const handleCommandSave = useCallback(
        (index: number, metadata: Record<string, unknown>) => {
            const action = actionFields[index];
            if (!action) return;

            // Update action fields
            setActionFields((prev) => {
                const updated = [...prev];
                if (updated[index]) {
                    updated[index] = {
                        ...updated[index],
                        metadata,
                    };
                }
                return updated;
            });

            // Update node data in flow
            const node = flowManager.getNodes().find((n) => n.id === action.id);
            if (node) {
                console.log("PC", node)
                flowManager.updateNodeMetadata(node.id, metadata);
                updateFlowState();
            }
        },
        [actionFields, updateFlowState]
    );

    const removeAction = useCallback(
        (index: number) => {
            const action = actionFields[index];
            if (!action) return;

            // Remove from flow
            flowManager.removeNode(action.id);
            updateFlowState();

            // Remove from action fields
            setActionFields((prev) => prev.filter((_, i) => i !== index));
        },
        [actionFields, updateFlowState]
    );

    const moveAction = useCallback(
        (from: number, to: number) => {
            const fromAction = actionFields[from];
            const toAction = actionFields[to];
            if (!fromAction || !toAction) return;

            // Swap nodes in flow
            flowManager.swapNodes(fromAction.id, toAction.id);
            updateFlowState();

            // Update action fields order
            setActionFields((prev) => {
                const updated = [...prev];
                const [removed] = updated.splice(from, 1);
                updated.splice(to, 0, removed);
                return updated;
            });
        },
        [actionFields, updateFlowState]
    );

    // Flow Operations
    const updateNodePosition = useCallback(
        (nodeId: string, position: NodePosition) => {
            flowManager.updateNodePosition(nodeId, position);
            updateFlowState();
        },
        [updateFlowState]
    );

    const addEdge = useCallback(
        (edge: FlowEdge) => {
            flowManager.addEdge(edge);
            updateFlowState();
        },
        [updateFlowState]
    );

    const removeEdge = useCallback(
        (edgeId: string) => {
            flowManager.removeEdge(edgeId);
            updateFlowState();
        },
        [updateFlowState]
    );

    return (
        <ProcedureContext.Provider
            value={{
                // Action management
                actionFields,
                handleCommandSelect,
                handleCommandEdit,
                handleCommandSave,
                removeAction,
                moveAction,

                // Flow state
                flowNodes: flowState.nodes,
                flowEdges: flowState.edges,
                updateNodePosition,
                addEdge,
                removeEdge,

                // UI state
                selectedCommandIndex,
                lastFocusedInput,
                setLastFocusedInput,
            }}>
            {children}
        </ProcedureContext.Provider>
    );
}

export function useProcedure() {
    const context = useContext(ProcedureContext);
    if (!context) {
        throw new Error("useProcedure must be used within a ProcedureProvider");
    }
    return context;
}
