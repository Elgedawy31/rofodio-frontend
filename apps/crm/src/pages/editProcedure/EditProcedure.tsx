import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FormProvider } from "react-hook-form";
import { useProcedureForm } from "../../hooks/useProcedureForm";
import { type ProcedureSchema } from "../../lib/schemas/procedure.schema";
import { toast } from "react-hot-toast";
import { ProcedureProvider } from "../../contexts/ProcedureContext";
import Container from "@rofodio/ui/container";
import ProcedureForm from "../newProcedure/components/ProcedureForm";
import AutomationHeader from "@/components/client/AutomationHeader/AutomationHeader";
import CardContainer from "@rofodio/ui/card-container";
import { flowManager } from "@/utils/flowManager";
import { initializeFlowFromProcedure, createDefaultProcedure } from "@/utils/flowInitializer";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import { type FlowNode, type FlowEdge } from "@/types/flow.types";
import { useGetProcedureById, useUpdateProcedure } from "@/lib/actions/procedures.actions";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import { logger } from "@/utils/logger";

export default function EditProcedure() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const [isInitialized, setIsInitialized] = useState(false);
    const [isFormInitialized, setIsFormInitialized] = useState(false);

    // Store the latest nodes from FlowCanvas
    const [canvasNodes, setCanvasNodes] = useState<FlowNode[]>([]);
    // Store the latest edges from FlowCanvas
    const [canvasEdges, setCanvasEdges] = useState<FlowEdge[]>([]);

    // Use a ref to track if a submission is in progress to prevent multiple submissions
    const isSubmittingRef = useRef(false);

    // Fetch procedure data using the API hook
    const { data: procedureResponse, isPending: isLoading, isError, error } = useGetProcedureById(id || "", !!id);

    // Get the update procedure mutation
    const { updateProcedure, isPending: isUpdating } = useUpdateProcedure(id || "");

    // Extract procedure data from the response - memoize to prevent infinite renders
    const procedureData = useMemo(() => {
        if (!procedureResponse?.data) return null;

        // Create actions array from flow nodes if needed
        const actions =
            procedureResponse.data.flow?.nodes?.map((node, index) => ({
                order: index + 1,
                command: node.type,
                component: {
                    name: node.type,
                    props: {},
                },
                metadata: node.data?.metadata || {},
                nodeId: node.id, // Store node ID for reference
            })) || [];

        return {
            name: procedureResponse.data.name,
            description: procedureResponse.data.description || "",
            category: procedureResponse.data.category,
            actions: actions,
            flow: procedureResponse.data.flow,
            orderingDirection: procedureResponse.data.orderingDirection || "vertical", // Include ordering direction with default
        };
    }, [procedureResponse?.data]);

    // Callback to receive updated nodes from FlowCanvas via ProcedureForm
    const handleCanvasNodesUpdate = useCallback((nodes: FlowNode[]) => {
        logger.log("EditProcedure received updated canvas nodes:", nodes);
        setCanvasNodes(nodes);
    }, []);

    // Callback to receive updated edges from FlowCanvas via ProcedureForm
    const handleCanvasEdgesUpdate = useCallback((edges: FlowEdge[]) => {
        logger.log("EditProcedure received updated canvas edges:", edges);
        setCanvasEdges(edges);
    }, []);

    // Initialize flow manager with procedure data
    useEffect(() => {
        if (procedureData && !isInitialized) {
            try {
                logger.log("Initializing flow with procedure data:", procedureData);
                initializeFlowFromProcedure(procedureData);

                // Initialize canvasNodes with the nodes from the procedure data
                if (procedureData.flow?.nodes) {
                    setCanvasNodes(procedureData.flow.nodes as FlowNode[]);
                }

                // Initialize canvasEdges with the edges from the procedure data
                if (procedureData.flow?.edges) {
                    setCanvasEdges(procedureData.flow.edges as FlowEdge[]);
                }

                // Set initialized flag after everything is set up
                setIsInitialized(true);
            } catch (error) {
                console.error("Failed to initialize flow:", error);
                showErrorToast("Failed to initialize procedure flow");
                // Even if initialization fails, mark as initialized to prevent infinite loops
                setIsInitialized(true);
            }
        }
    }, [procedureData, isInitialized]);

    // Clean up flow manager state when component unmounts
    useEffect(() => {
        return () => {
            // Reset flow manager state with an empty procedure when component unmounts
            const emptyProcedure = createDefaultProcedure();
            initializeFlowFromProcedure(emptyProcedure);
            logger.log("Flow manager state reset on EditProcedure unmount");
        };
    }, []);

    // Show error message if there's an error fetching the procedure
    useEffect(() => {
        if (isError && error) {
            console.error("Failed to fetch procedure:", error);
            showErrorToast("Failed to fetch procedure");
        }
    }, [isError, error]);

    const handleSubmit = useCallback(
        async (data: ProcedureSchema) => {
            if (!id) {
                showErrorToast("Procedure ID is missing");
                return;
            }

            // Prevent multiple submissions
            if (isSubmittingRef.current || isUpdating) {
                logger.log("Submission already in progress, ignoring duplicate submit");
                return;
            }

            // Set the submitting flag
            isSubmittingRef.current = true;

            try {
                logger.log(
                    "=========================================Edit Procedure==============================================="
                );

                // Log the current state of all data sources
                logger.log("Canvas nodes:", JSON.stringify(canvasNodes, null, 2));
                logger.log("FlowManager nodes:", JSON.stringify(flowManager.getNodes(), null, 2));
                logger.log("Form actions:", JSON.stringify(data.actions || [], null, 2));

                // Check for required fields
                const invalidFields: string[] = [];

                // Check name field
                if (!data.name || data.name.trim().length < 3) {
                    invalidFields.push("Name (minimum 3 characters)");
                }

                // Check description field
                if (!data.description || data.description.trim().length < 3) {
                    invalidFields.push("Description (minimum 3 characters)");
                }

                // Check category field
                // if (!data.category) {
                //   invalidFields.push("Category");
                // }

                // IMPORTANT: Create a merged version of nodes that combines:
                // 1. The positions from canvasNodes
                // 2. The metadata from flowManager
                // 3. The metadata from form actions

                // Start with the latest nodes from flowManager
                const flowManagerNodes = flowManager.getNodes();

                // Get the form actions
                const formActions = data.actions || [];

                // Create merged nodes
                const mergedNodes = canvasNodes.map((canvasNode) => {
                    // Find corresponding nodes in other sources
                    const flowManagerNode = flowManagerNodes.find((n) => n.id === canvasNode.id);
                    const formAction = formActions.find((action) => action.nodeId === canvasNode.id);

                    // Start with canvas node for position and basic data
                    const mergedNode = { ...canvasNode };

                    // Create a merged metadata object, prioritizing in this order:
                    // 1. Form action metadata (most recent user input)
                    // 2. FlowManager metadata (persistent state)
                    // 3. Canvas node metadata (visual state)
                    const mergedMetadata = {
                        ...(flowManagerNode?.data?.metadata || {}),
                        ...(formAction?.metadata || {}),
                        ...(canvasNode.data?.metadata || {}),
                    };

                    // Update the node data with merged metadata
                    mergedNode.data = {
                        ...mergedNode.data,
                        metadata: mergedMetadata,
                    };

                    logger.log(`Merged metadata for node ${canvasNode.id}:`, mergedMetadata);

                    return mergedNode;
                });

                // Update flowManager with the merged nodes
                flowManager.setState({
                    ...flowManager.getState(),
                    nodes: mergedNodes,
                });

                // Now validate all nodes with the merged metadata
                mergedNodes.forEach((node) => {
                    flowManager.validateNodeMetadata(node.id);
                });

                // Get the updated nodes after validation
                const validatedNodes = flowManager.getNodes();

                // Log the nodes for debugging
                logger.log(
                    "Validated nodes with merged metadata:",
                    validatedNodes.map((node) => ({
                        id: node.id,
                        type: node.type,
                        metadata: node.data?.metadata,
                        isValid: node.data?.isValid,
                        validationMessages: node.data?.validationMessages,
                    }))
                );

                // Check for commands with required fields that haven't been filled
                const invalidCommands = validatedNodes.filter((node) => {
                    return node.data?.isValid === false;
                });

                logger.log("Invalid Commands:", JSON.stringify(invalidCommands, null, 2));

                // Add invalid commands to the invalidFields array with detailed validation messages
                if (invalidCommands.length > 0) {
                    invalidCommands.forEach((node) => {
                        // If there are specific validation messages, show them
                        if (node.data?.validationMessages && node.data.validationMessages.length > 0) {
                            const validationMessages = node.data.validationMessages.join(", ");
                            invalidFields.push(`Action "${node.type}": ${validationMessages}`);
                        } else {
                            // Generic message if no specific validation messages are available
                            invalidFields.push(`Action "${node.type}" has invalid or missing required fields`);
                        }
                    });
                }

                // If there are invalid fields, show toast and prevent submission
                if (invalidFields.length > 0) {
                    // Use toast.dismiss() to clear any existing toasts first
                    toast.dismiss();

                    // Add a small delay to ensure any previous toasts are fully dismissed
                    setTimeout(() => {
                        showErrorToast(
                            <div>
                                <p className="font-semibold mb-1">Please fix the following issues:</p>
                                <ul className="list-disc pl-5">
                                    {invalidFields.map((field, index) => (
                                        <li key={index}>{field}</li>
                                    ))}
                                </ul>
                            </div>,
                            // @ts-expect-error ignore
                            { id: "validation-error" } // Use a consistent ID to prevent duplicates
                        );
                    }, 100);

                    isSubmittingRef.current = false;
                    return;
                }

                // Use the latest edges from FlowCanvas via canvasEdges state or flowManager
                let edges = canvasEdges.length > 0 ? canvasEdges : flowManager.getEdges();
                // Update node order based on visual positions before getting the order
                flowManager.updateNodeOrderFromPosition();

                // Get the node order from flowManager (now based on visual positions)
                const nodeOrder = flowManager.getNodeOrder();

                // Log the node order and positions for debugging
                logger.log("Node order for submission:", nodeOrder);
                logger.log(
                    "Node positions:",
                    nodeOrder.map((id) => {
                        const node = mergedNodes.find((n) => n.id === id);
                        return {
                            id,
                            type: node?.type,
                            position: node?.position,
                            order: node?.data?.metadata?.order,
                        };
                    })
                );

                // Log the nodes and edges being used for submission
                logger.log("Submit using canvas nodes:", canvasNodes);
                logger.log("Submit using canvas edges:", canvasEdges);
                logger.log("Submit using flow manager nodes:", flowManager.getNodes());
                logger.log("Submit using flow manager edges:", flowManager.getEdges());
                logger.log("Submit using node order:", nodeOrder);

                // Validate flow
                if (mergedNodes.length === 0) {
                    showErrorToast("Please add at least one action to the procedure");
                    isSubmittingRef.current = false;
                    return;
                }

                // We've already checked for invalid nodes earlier, so we don't need to check again

                // Validate edges - ensure all source and target nodes exist
                const nodeIds = new Set(mergedNodes.map((node) => node.id));
                const invalidEdges = edges.filter((edge) => !nodeIds.has(edge.source) || !nodeIds.has(edge.target));

                if (invalidEdges.length > 0) {
                    console.warn("Invalid edges (referencing non-existent nodes):", invalidEdges);
                    // Remove invalid edges
                    const validEdges = edges.filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target));
                    logger.log("Using only valid edges:", validEdges);
                    // Update edges to only include valid ones
                    edges = validEdges;
                }

                // Transform nodes into actions array, merging with form data
                const actions = nodeOrder
                    .map((nodeId, index) => {
                        // Find the node in mergedNodes first, then fallback to flowManager
                        let node = mergedNodes.find((n: FlowNode) => n.id === nodeId);

                        if (!node) {
                            console.warn(`Node ${nodeId} not found in mergedNodes, trying flowManager`);
                            node = flowManager.getNodes().find((n) => n.id === nodeId);
                        }

                        if (!node) {
                            console.warn(`Node ${nodeId} not found in either mergedNodes or flowManager`);
                            return null;
                        }

                        // Get metadata from form data by nodeId
                        const formAction = data.actions?.find((action) => action.nodeId === node!.id);
                        const formMetadata = formAction?.metadata || {};

                        // Get metadata from node data
                        const nodeMetadata = node.data?.metadata || {};

                        // Merge metadata, prioritizing node metadata as it's the most up-to-date
                        const metadata = { ...formMetadata, ...nodeMetadata };

                        // Log the metadata for debugging
                        logger.log(`Metadata for node ${node.id} (${node.type}):`, {
                            formMetadata,
                            nodeMetadata,
                            mergedMetadata: metadata,
                        });

                        return {
                            order: index + 1,
                            command: node.type,
                            component: {
                                name: node.type,
                                props: {},
                            },
                            metadata,
                            params: [], // Optional params array
                            nodeId: node.id, // Store node ID for reference
                        };
                    })
                    .filter((action): action is NonNullable<typeof action> => action !== null);

                // Prepare flow data for storage
                const flowData = {
                    nodes: mergedNodes.map((node: FlowNode) => ({
                        id: node.id,
                        type: node.type,
                        position: node.position,
                        data: {
                            metadata: node.data?.metadata || {},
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

                // Get the current ordering direction from flowManager
                const orderingDirection = flowManager.getOrderingDirection();

                // Combine form data with actions, flow data, and ordering direction
                const procedureUpdateData = {
                    name: data.name,
                    description: data.description,
                    // category: data.category,
                    actions,
                    flow: flowData,
                    orderingDirection, // Include the ordering direction
                };

                // Log the complete procedure data
                // console.group("Procedure Update");
                logger.log("Form Data:", data);
                logger.log("Flow State:", {
                    nodes: mergedNodes.map((node: FlowNode) => ({
                        id: node.id,
                        type: node.type,
                        metadata: node.data?.metadata,
                        isValid: node.data?.isValid,
                        validationMessages: node.data?.validationMessages,
                    })),
                    edges: edges.map((edge) => ({
                        id: edge.id,
                        source: {
                            id: edge.source,
                            type: mergedNodes.find((n: FlowNode) => n.id === edge.source)?.type,
                        },
                        target: {
                            id: edge.target,
                            type: mergedNodes.find((n: FlowNode) => n.id === edge.target)?.type,
                        },
                    })),
                    executionOrder: nodeOrder.map((id) => ({
                        id,
                        type: mergedNodes.find((n: FlowNode) => n.id === id)?.type,
                        metadata: mergedNodes.find((n: FlowNode) => n.id === id)?.data?.metadata,
                    })),
                });
                logger.log("Procedure Data:", procedureUpdateData);
                // console.groupEnd();

                // Call the API to update the procedure
                await updateProcedure(procedureUpdateData);
                toast.success("Procedure updated successfully");
                navigate(`${mainPath}/automation?activeTab=procedures`);
            } catch (error) {
                console.error("Failed to update procedure:", error);
                showErrorToast("Failed to update procedure");
            } finally {
                // Reset the submitting flag
                isSubmittingRef.current = false;
            }
        },
        [id, canvasNodes, canvasEdges, updateProcedure, navigate, isUpdating]
    );

    // Create procedure context with the form methods
    const { formMethods, ...procedureContext } = useProcedureForm({
        onSubmit: handleSubmit,
        initialData: procedureData || undefined,
    });

    // Set form values only once when procedure data is first available
    useEffect(() => {
        if (procedureData && formMethods && !isFormInitialized) {
            // Reset the form with the procedure data
            formMethods.reset(procedureData);
            logger.log("Form reset with procedure data:", procedureData);
            setIsFormInitialized(true);
        }
    }, [procedureData, formMethods, isFormInitialized]);

    if (isLoading || !isInitialized) {
        return (
            <Container>
                <CardContainer>
                    <div className="flex flex-col items-center justify-center h-64">
                        <LoadingSpinner notScreenSize={true} />
                        <p className="mt-4 text-lg">Loading procedure...</p>
                    </div>
                </CardContainer>
            </Container>
        );
    }

    if (isError) {
        return (
            <Container>
                <CardContainer>
                    <div className="flex flex-col items-center justify-center h-64">
                        <p className="text-lg text-danger">Error loading procedure</p>
                        <p className="mt-2 text-sm text-default-500">{error?.message || "Unknown error"}</p>
                        <button
                            className="mt-4 px-4 py-2 bg-primary text-white rounded-md"
                            onClick={() => navigate(`${mainPath}/automation?activeTab=procedures`)}>
                            Back to Procedures
                        </button>
                    </div>
                </CardContainer>
            </Container>
        );
    }

    if (!procedureData) {
        return (
            <Container>
                <CardContainer>
                    <div className="flex flex-col items-center justify-center h-64">
                        <p className="text-lg">Procedure not found</p>
                        <button
                            className="mt-4 px-4 py-2 bg-primary text-white rounded-md"
                            onClick={() => navigate(`${mainPath} / automation ? activeTab = procedures`)}>
                            Back to Procedures
                        </button>
                    </div>
                </CardContainer>
            </Container>
        );
    }

    return (
        <Container>
            <CardContainer>
                <div className="space-y-6">
                    {/* Header */}
                    <AutomationHeader title="Edit Procedure" />

                    {/* Form */}
                    <FormProvider {...formMethods}>
                        <ProcedureProvider {...procedureContext}>
                            <ProcedureForm
                                onSubmit={handleSubmit}
                                isSubmitting={isUpdating || isSubmittingRef.current}
                                onCancel={() =>
                                    navigate(`${mainPath}/automation?activeTab=procedures`)
                                }
                                onCanvasNodesUpdate={handleCanvasNodesUpdate}
                                onCanvasEdgesUpdate={handleCanvasEdgesUpdate}
                            />
                        </ProcedureProvider>
                    </FormProvider>
                </div>
            </CardContainer>
        </Container>
    );
}