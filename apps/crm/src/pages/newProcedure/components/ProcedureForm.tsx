import React from "react";
import { useFormContext, Controller } from "react-hook-form";
import { Button } from "@heroui/react";
import { type ProcedureSchema } from "@/lib/schemas/procedure.schema";
import { useProcedure } from "@/contexts/ProcedureContext";
import UniTextInput from "@rofodio/ui/uni-text-input"
import { FlowCanvas } from "@/components/flow/FlowCanvas";
import { type FlowNode, type FlowEdge } from "@/types/flow.types";
import { type CommandType } from "@/pages/automation/tabs/procedures/types/commands";
import { flowManager } from "@/utils/flowManager";

interface ProcedureFormProps {
  isSubmitting: boolean;
  onCancel: () => void;
  onSubmit: (data: ProcedureSchema) => void;
  onCanvasNodesUpdate?: (nodes: FlowNode[]) => void; // Prop to receive canvas nodes updates
  onCanvasEdgesUpdate?: (edges: FlowEdge[]) => void; // Prop to receive canvas edges updates
}

export default function ProcedureForm({
  isSubmitting,
  onCancel,
  onSubmit,
  onCanvasNodesUpdate,
  onCanvasEdgesUpdate,
}: ProcedureFormProps) {
  const {
    register,
    formState: { errors },
    handleSubmit,
    setValue,
    getValues,
    control,
    watch,
  } = useFormContext<ProcedureSchema>();

  const { handleCommandSelect, flowNodes, flowEdges } = useProcedure();

  // Store the latest nodes from FlowCanvas
  const [canvasNodes, setCanvasNodes] = React.useState<FlowNode[]>(flowNodes);
  // Store the latest edges from FlowCanvas
  const [canvasEdges, setCanvasEdges] = React.useState<FlowEdge[]>(flowEdges);

  // Track if form submission is in progress
  const isSubmittingRef = React.useRef(false);

  // Watch for changes in the actions array to update flowManager's node metadata
  React.useEffect(() => {
    const subscription = watch((formValues) => {
      if (!formValues?.actions || !Array.isArray(formValues.actions)) return;

      formValues.actions.forEach((action) => {
        if (!action || !action.nodeId) return;

        // Find the corresponding node in flowManager by nodeId
        const node = flowManager.getNodes().find((n) => n.id === action.nodeId);
        if (node && action.metadata) {
          // Update the node's metadata in flowManager
          flowManager.updateNodeMetadata(node.id, action.metadata);
        }
      });
    });

    return () => subscription.unsubscribe();
  }, [watch]);

  const handleNodesChange = React.useCallback(
    (nodes: FlowNode[]) => {
      // Get current state from FlowManager to ensure we have the latest
      const flowState = flowManager.getState();
      const flowManagerNodes = flowManager.getNodes();
      const validNodes = nodes.filter((node) => !flowState.deletedIds.has(node.id));
      const currentActions = getValues("actions") || [];

      // logger.log(
      //   "handleNodesChange called with nodes:",
      //   nodes.map((n) => ({ id: n.id, type: n.type }))
      // );
      // logger.log(
      //   "flowManagerNodes:",
      //   flowManagerNodes.map((n) => ({ id: n.id, type: n.type, metadata: n.data?.metadata }))
      // );

      // Update form actions with new node data and preserve metadata
      const updatedActions = validNodes.map((node, index) => {
        // Find the corresponding node in flowManager to get the latest metadata
        const flowManagerNode = flowManagerNodes.find((n) => n.id === node.id);

        // Find existing action by nodeId first, then fallback to command type
        const existingAction = currentActions.find(
          (action) => action.nodeId === node.id || (action.nodeId === undefined && action.command === node.type)
        );

        // Start with existing metadata from form
        let metadata = existingAction?.metadata || {};

        // If we have metadata from flowManager, prioritize it
        if (flowManagerNode?.data?.metadata) {
          metadata = { ...metadata, ...flowManagerNode.data.metadata };
        }

        // Then merge with node metadata if available
        if (node.data?.metadata) {
          Object.entries(node.data.metadata).forEach(([key, value]) => {
            if (value !== undefined && value !== "") {
              metadata[key] = value;
            }
          });
        }

        // logger.log(`Metadata for node ${node.id}:`, metadata);

        return {
          order: index + 1,
          command: node.type,
          metadata,
          component: {
            name: node.type,
            props: {},
          },
          params: [],
          nodeId: node.id, // Store node ID for reference
        };
      });

      // logger.log(
      //   "Setting form actions:",
      //   updatedActions.map((a) => ({ nodeId: a.nodeId, metadata: a.metadata }))
      // );
      setValue("actions", updatedActions, { shouldDirty: true });
    },
    [setValue, getValues]
  );

  const handleEdgesChange = React.useCallback(
    (edges: FlowEdge[]) => {
      try {
        // Update local state with the new edges
        setCanvasEdges(edges);

        // Forward the updated edges to the parent component if the callback is provided
        if (onCanvasEdgesUpdate) {
          onCanvasEdgesUpdate(edges);
        }

        // Get current state from FlowManager
        const flowState = flowManager.getState();
        const validNodes = flowNodes.filter((node) => !flowState.deletedIds.has(node.id));
        const currentActions = getValues("actions") || [];

        // Update form actions order based on edge connections
        const nodeOrder = new Map<string, number>();
        let currentOrder = 0;

        // Helper function to process nodes in order
        const processNode = (nodeId: string, visited: Set<string>) => {
          if (visited.has(nodeId)) return;
          visited.add(nodeId);
          nodeOrder.set(nodeId, currentOrder++);

          // Find edges where this node is the source
          edges
            .filter((edge) => edge.source === nodeId)
            .forEach((edge) => {
              processNode(edge.target, visited);
            });
        };

        // Start with nodes that have no incoming edges
        const nodesWithIncoming = new Set(edges.map((edge) => edge.target));
        validNodes
          .filter((node) => !nodesWithIncoming.has(node.id))
          .forEach((node) => {
            processNode(node.id, new Set());
          });

        // Make sure all nodes are included in the order
        validNodes.forEach((node) => {
          if (!nodeOrder.has(node.id)) {
            nodeOrder.set(node.id, currentOrder++);
          }
        });

        // Get the latest nodes from flowManager to ensure we have the latest metadata
        const flowManagerNodes = flowManager.getNodes();

        // Update form actions based on the new order
        const orderedActions = Array.from(nodeOrder.entries())
          .sort(([, orderA], [, orderB]) => orderA - orderB)
          .map(([nodeId]) => {
            // Find the node in validNodes
            const node = validNodes.find((n) => n.id === nodeId);

            // If node is not found, skip this entry
            if (!node) {
              console.warn(`Node with id ${nodeId} not found in validNodes`);
              return null;
            }

            // Find the corresponding node in flowManager to get the latest metadata
            const flowManagerNode = flowManagerNodes.find((n) => n.id === node.id);

            // Find existing action by nodeId first, then fallback to command type
            const existingAction = currentActions.find(
              (action) => action.nodeId === node.id || (action.nodeId === undefined && action.command === node.type)
            );

            // Start with existing metadata from form
            let metadata = existingAction?.metadata || {};

            // If we have metadata from flowManager, prioritize it
            if (flowManagerNode?.data?.metadata) {
              metadata = { ...metadata, ...flowManagerNode.data.metadata };
            }

            // Then merge with node metadata if available
            if (node.data?.metadata) {
              Object.entries(node.data.metadata).forEach(([key, value]) => {
                if (value !== undefined && value !== "") {
                  metadata[key] = value;
                }
              });
            }

            return {
              order: nodeOrder.get(nodeId)! + 1,
              command: node.type,
              metadata,
              component: {
                name: node.type,
                props: {},
              },
              params: [],
              nodeId: node.id, // Store node ID for reference
            };
          })
          .filter((action): action is NonNullable<typeof action> => action !== null);

        // logger.log(
        //   "Setting ordered actions:",
        //   orderedActions.map((a) => ({ nodeId: a.nodeId, metadata: a.metadata }))
        // );

        setValue("actions", orderedActions, { shouldDirty: true });
      } catch (error) {
        console.error("Error in handleEdgesChange:", error);
      }
    },
    [flowNodes, setValue, getValues, onCanvasEdgesUpdate]
  );

  const handleCommandAdd = React.useCallback(
    (command: CommandType, nodeId: string) => {
      handleCommandSelect(command, nodeId);
    },
    [handleCommandSelect]
  );

  // Handle nodes update from FlowCanvas
  const handleNodesUpdate = React.useCallback(
    (updatedNodes: FlowNode[]) => {
      setCanvasNodes(updatedNodes);

      // Forward the updated nodes to the parent component if the callback is provided
      if (onCanvasNodesUpdate) {
        onCanvasNodesUpdate(updatedNodes);
      }
    },
    [onCanvasNodesUpdate]
  );

  // Handle edges update from FlowCanvas
  const handleEdgesUpdate = React.useCallback(
    (updatedEdges: FlowEdge[]) => {
      setCanvasEdges(updatedEdges);

      // Forward the updated edges to the parent component if the callback is provided
      if (onCanvasEdgesUpdate) {
        onCanvasEdgesUpdate(updatedEdges);
      }
    },
    [onCanvasEdgesUpdate]
  );

  const handleFormSubmit = React.useCallback(
    (data: ProcedureSchema) => {
      // Prevent multiple submissions
      if (isSubmittingRef.current || isSubmitting) {
        // logger.log("Form submission already in progress, ignoring duplicate submit");
        return;
      }

      // Check if there's an active node modal open
      // const activeNodeId = flowManager.getActiveNodeId();
      // if (activeNodeId) {
      //   logger.log("Active node modal detected in ProcedureForm:", activeNodeId);

      //   // Show toast message asking user to save the command first
      //   import("react-hot-toast").then(({ toast }) => {
      //     toast.dismiss();
      //     showErrorToast(
      //       <div>
      //         <p className="font-semibold mb-1">Please save the open command first</p>
      //         <p>You have an unsaved command. Please save it before submitting the form.</p>
      //       </div>,
      //       { id: "save-command-first" }
      //     );
      //   });

      //   return;
      // }

      // Set the submitting flag
      isSubmittingRef.current = true;

      try {
        // IMPORTANT: Always use the latest nodes from flowManager to ensure we have the latest metadata
        const flowManagerNodes = flowManager.getNodes();

        // Merge canvasNodes with flowManagerNodes to get the most up-to-date nodes
        // This ensures we have both the latest positions from canvasNodes and the latest metadata from flowManager
        const nodes = canvasNodes.map((canvasNode) => {
          const flowManagerNode = flowManagerNodes.find((n) => n.id === canvasNode.id);
          if (flowManagerNode) {
            // Use position from canvasNode but metadata from flowManagerNode
            return {
              ...canvasNode,
              data: {
                ...canvasNode.data,
                metadata: flowManagerNode.data?.metadata || canvasNode.data?.metadata || {},
                isValid: flowManagerNode.data?.isValid,
                validationMessages: flowManagerNode.data?.validationMessages,
              },
            };
          }
          return canvasNode;
        });

        // Log the merged nodes for debugging
        // logger.log(
        //   "Merged nodes for submission:",
        //   nodes.map((node) => ({
        //     id: node.id,
        //     type: node.type,
        //     metadata: node.data?.metadata,
        //     isValid: node.data?.isValid,
        //   }))
        // );

        // Log the form data actions for comparison
        // logger.log(
        //   "Form data actions:",
        //   data.actions?.map((action) => ({
        //     nodeId: action.nodeId,
        //     command: action.command,
        //     metadata: action.metadata,
        //   }))
        // );

        // Log the flowManager nodes for comparison
        // logger.log(
        //   "FlowManager nodes:",
        //   flowManagerNodes.map((node) => ({
        //     id: node.id,
        //     type: node.type,
        //     metadata: node.data?.metadata,
        //     isValid: node.data?.isValid,
        //   }))
        // );

        // Use the latest edges from FlowCanvas or flowManager
        const edges = canvasEdges.length > 0 ? canvasEdges : flowManager.getEdges();
        const nodeOrder = flowManager.getNodeOrder();

        // Transform nodes into actions array, merging with form data
        const actions = nodeOrder
          .map((nodeId, index) => {
            // Find the node in our merged nodes array
            const node = nodes.find((n) => n.id === nodeId);

            if (!node) {
              console.warn(`Node ${nodeId} not found in nodes array`);
              return null;
            }

            // Get metadata from form data by nodeId
            const formAction = data.actions?.find((action) => action.nodeId === node.id);
            const formMetadata = formAction?.metadata || {};

            // Get metadata from node data (which now has the latest metadata from flowManager)
            const nodeMetadata = node.data?.metadata || {};

            // Merge metadata, prioritizing node metadata as it's the most up-to-date
            const metadata = { ...formMetadata, ...nodeMetadata };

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
          nodes: nodes.map((node) => ({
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
            type: edge.type || "default",
            animated: edge.animated || true,
          })),
        };

        // Combine form data with actions and flow data
        const procedureData = {
          name: data.name,
          description: data.description,
          // category: data.category,
          actions,
          flow: flowData,
        };

        // Call the onSubmit callback with the complete procedure data
        onSubmit(procedureData);
      } finally {
        // Reset the submitting flag after a short delay to allow the parent component to handle the submission
        setTimeout(() => {
          isSubmittingRef.current = false;
        }, 500);
      }
    },
    [canvasNodes, canvasEdges, onSubmit, isSubmitting]
  );

  return (
    <form className="space-y-6" onSubmit={handleSubmit(handleFormSubmit)}>
      <div className="grid gap-6">
        {/* <div className="flex gap-2">
          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <UniTextInput
                type="select"
                label="Category"
                placeholder="Category name"
                isRequired
                isInvalid={!!errors.category}
                errorMessage={errors.category?.message}
                options={[
                  { value: "Contacts", label: "Contacts" },
                  { value: "Jobs", label: "Jobs" },
                  { value: "Invoices", label: "Invoices" },
                  { value: "General", label: "General" },
                ]}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        </div> */}
        <UniTextInput
          type="text"
          label="Name"
          placeholder="Procedure name"
          isRequired
          isInvalid={!!errors.name}
          errorMessage={errors.name?.message}
          {...register("name")}
        />
        <UniTextInput
          type="textarea"
          label="Description"
          placeholder="Procedure Description"
          isInvalid={!!errors.description}
          errorMessage={errors.description?.message}
          minRows={3}
          isRequired
          {...register("description")}
        />

        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Actions</h3>
          <div className="border border-divider rounded-lg overflow-hidden">
            <FlowCanvas
              initialNodes={flowNodes}
              initialEdges={flowEdges}
              onNodesChange={handleNodesChange}
              onEdgesChange={handleEdgesChange}
              onAddNode={handleCommandAdd}
              onNodesUpdate={handleNodesUpdate}
              onEdgesUpdate={handleEdgesUpdate}
            />
          </div>

          {errors.actions && (
            <div className="text-danger text-sm">{errors.actions.message || "At least one action is required"}</div>
          )}
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="flat" color="default" onPress={onCancel} type="button">
          Cancel
        </Button>
        <Button type="submit" color="primary" isLoading={isSubmitting} disabled={isSubmitting}>
          Save
        </Button>
      </div>
    </form>
  );
}