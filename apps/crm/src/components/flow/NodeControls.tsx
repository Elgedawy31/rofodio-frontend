import React from "react";
import { Button, Tooltip } from "@heroui/react";
import { X, Save, Check } from "lucide-react";
import { type FlowNode } from "@/types/flow.types";
import { COMMAND_CONFIGS, CommandComponentProps } from "@/pages/automation/tabs/procedures/types/commands";
import { FormProvider, useForm } from "react-hook-form";
import { flowManager } from "@/utils/flowManager";

// Import command-specific components
import SendEmail from "@/pages/newProcedure/components/commands/SendEmail";
import SendSms from "@/pages/newProcedure/components/commands/SendSms";
import SendNotification from "@/pages/newProcedure/components/commands/SendNotification";
import CreateTask from "@/pages/newProcedure/components/commands/CreateTask";
import AddRemoveTag from "@/pages/newProcedure/components/commands/AddRemoveTag";
import AddDelay from "@/pages/newProcedure/components/commands/AddDelay";
import AssignRepresentative from "@/pages/newProcedure/components/commands/AssignRepresentative";
import AchieveMilestone from "@/pages/newProcedure/components/commands/AchieveMilestone";
import AddRemoveMilestone from "@/pages/newProcedure/components/commands/AddRemoveMilestone";
import ChangeType from "@/pages/newProcedure/components/commands/ChangeType";
import CreateJob from "@/pages/newProcedure/components/commands/CreateJob";
import SetTimer from "@/pages/newProcedure/components/commands/SetTimer";
import CreateInvoice from "@/pages/newProcedure/components/commands/CreateInvoice";
import ChargeInvoice from "@/pages/newProcedure/components/commands/ChargeInvoice";
import AddRemoveStatus from "@/pages/newProcedure/components/commands/AddRemoveStatus";
import { logger } from "@/utils";

// Map command types to their respective components
const COMMAND_COMPONENTS: Record<string, React.ComponentType<CommandComponentProps>> = {
  SEND_EMAIL: SendEmail,
  SEND_SMS: SendSms,
  SEND_NOTIFICATION: SendNotification,
  CREATE_TASK: CreateTask,
  ADD_TAG: AddRemoveTag,
  REMOVE_TAG: AddRemoveTag,
  ADD_STATUS: AddRemoveStatus,
  REMOVE_STATUS: AddRemoveStatus,
  ADD_DELAY: AddDelay,
  ASSIGN_REPRESENTATIVE: AssignRepresentative,
  ACHIEVE_MILESTONE: AchieveMilestone,
  ADD_MILESTONE: AddRemoveMilestone,
  REMOVE_MILESTONE: AddRemoveMilestone,
  CHANGE_TYPE: ChangeType,
  CREATE_JOB: CreateJob,
  SET_TIMER: SetTimer,
  CREATE_INVOICE: CreateInvoice,
  CHARGE_INVOICE: ChargeInvoice,
};

interface NodeControlsProps {
  node: FlowNode;
  onClose: () => void;
  onChange: (node: FlowNode) => void;
}

// Create a memoized version of the NodeControls component to prevent unnecessary rerenders
export const NodeControls = React.memo(
  function NodeControlsInner({ node, onClose, onChange }: NodeControlsProps) {
    // @ts-ignore
    const config = COMMAND_CONFIGS[node.type];
    const [isSaving, setIsSaving] = React.useState(false);
    const [saveSuccess, setSaveSuccess] = React.useState(false);

    // Use refs to track the node state
    const nodeIdRef = React.useRef(node.id);
    const prevNodeTypeRef = React.useRef(node.type);
    const isInitialRender = React.useRef(true);
    const formValuesRef = React.useRef<any>(null);

    // Track if we're currently switching nodes to prevent data loss
    const isSwitchingNodesRef = React.useRef(false);

    // Create the form instance at the top level of the component
    const methods = useForm({
      defaultValues: {
        // Create a unique namespace for the node using its ID and type
        [`node_${node.id}`]: {
          command: node.type,
          metadata: node.data?.metadata || {},
          nodeId: node.id, // Store node ID for reference
        },
      },
      mode: "onChange", // Enable onChange mode for more responsive validation
    });

    // Get the current metadata from flowManager to ensure we have the latest
    const currentNode = flowManager.getNodes().find((n) => n.id === node.id);
    const currentMetadata = currentNode?.data?.metadata || node.data?.metadata || {};

    // Reset the form when the node type or ID changes to ensure a clean form state
    React.useEffect(() => {
      // Check if the node type or ID has changed
      const nodeTypeChanged = prevNodeTypeRef.current !== node.type;
      const nodeIdChanged = nodeIdRef.current !== node.id;

      if (nodeTypeChanged || nodeIdChanged || isInitialRender.current) {
        // Mark that we're switching nodes to prevent data loss
        isSwitchingNodesRef.current = true;

        // If we're switching from one node to another (not initial render)
        if (!isInitialRender.current && nodeIdChanged) {
          // Save the previous node's metadata before switching
          saveCurrentFormValues();
        }

        // Set the active node ID in flowManager
        flowManager.setActiveNodeId(node.id);

        // Get the latest metadata directly from flowManager to ensure we have the correct data
        const flowManagerNode = flowManager.getNodes().find((n) => n.id === node.id);
        let freshMetadata = flowManagerNode?.data?.metadata || {};

        // Initialize default values for ADD_DELAY and SET_TIMER if metadata is empty
        if ((node.type === "ADD_DELAY" || node.type === "SET_TIMER") && Object.keys(freshMetadata).length === 0) {
          freshMetadata = {
            minutes: 0,
            hours: 0,
            days: 1,
            weeks: 0,
            months: 0,
            years: 0,
            nodeId: node.id,
          };

          // Update the flowManager with these default values immediately
          flowManager.updateNodeMetadata(node.id, freshMetadata);

        }


        // Force a complete form reset with the fresh metadata
        methods.reset({
          [`node_${node.id}`]: {
            command: node.type,
            metadata: freshMetadata,
            nodeId: node.id,
          },
        });

        // Update the refs
        prevNodeTypeRef.current = node.type;
        nodeIdRef.current = node.id;
        isInitialRender.current = false;

        // After a short delay, mark that we're done switching nodes
        setTimeout(() => {
          isSwitchingNodesRef.current = false;
        }, 100);
      }
    }, [node.id, node.type, methods]);

    // Log the current metadata for debugging and handle unmounting
    React.useEffect(() => {
      return () => {
        // Only save if we're not in the middle of switching nodes
        if (!isSwitchingNodesRef.current) {
          // Ensure we save on unmount
          saveCurrentFormValues();
        }
      };
    }, [currentMetadata, node.id]);

    // Get the appropriate component for this command type
    const CommandComponent = COMMAND_COMPONENTS[node.type];

    // Watch for form changes and update formValuesRef immediately
    React.useEffect(() => {
      const subscription = methods.watch((value) => {
        // Only update if we're not in the middle of switching nodes
        if (!isSwitchingNodesRef.current) {
          formValuesRef.current = value;
        }
      });
      return () => subscription.unsubscribe();
    }, [methods]);

    // Handle metadata updates from command components
    const handleSave = React.useCallback(
      (metadata: Record<string, unknown>) => {
        // Only process if we're not in the middle of switching nodes
        if (!isSwitchingNodesRef.current) {
          // Update the flowManager's state with the new metadata
          flowManager.updateNodeMetadata(node.id, metadata);

          // Validate the node metadata
          const { isValid, validationMessages } = flowManager.validateNodeMetadata(node.id);

          // Update the node in the FlowCanvas
          onChange({
            ...node,
            data: {
              ...node.data,
              metadata,
              isValid,
              validationMessages,
            },
          });
        }
      },
      [node, onChange]
    );

    // Function to save the current form values
    const saveCurrentFormValues = React.useCallback(() => {
      // Only save if we're not in the middle of switching nodes
      if (isSwitchingNodesRef.current) {
        return;
      }

      // Get the latest form values from the ref
      const currentFormValues = formValuesRef.current || methods.getValues();
      const metadata = currentFormValues?.[`node_${node.id}`]?.metadata || {};

      // Only save if we have metadata
      if (Object.keys(metadata).length > 0) {
        handleSave(metadata);
      }
    }, [methods, handleSave, node.id]);

    // Helper function to update the parent form data
    const updateParentFormData = React.useCallback((context: string = "") => {
      // Only update if we're not in the middle of switching nodes
      if (isSwitchingNodesRef.current) {
        return;
      }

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
        console.error(`Failed to update parent form data${context ? ` on ${context}` : ""}:`, error);
      }
    }, []);

    // Handle save button click
    const handleSaveClick = React.useCallback(() => {
      logger.info("NodeControls: Save button clicked", {
        nodeId: node.id,
        nodeType: node.type,
        curr: isSwitchingNodesRef.current,
        isSwitchingNodesRef
      });
      // Only process if we're not in the middle of switching nodes
      if (isSwitchingNodesRef.current) {
        return;
      }

      setIsSaving(true);

      // Get the current form values
      const formValues = methods.getValues();
      let metadata = formValues[`node_${node.id}`]?.metadata || {};

      // Add initial values for ADD_DELAY if no metadata values are assigned
      if (node.type === "ADD_DELAY" && Object.keys(metadata).length === 0) {
        metadata = {
          minutes: 0,
          hours: 0,
          days: 1,
          weeks: 0,
          months: 0,
          years: 0,
          nodeId: node.id,
        };
      }

      // Add initial values for SET_TIMER if no metadata values are assigned
      if (node.type === "SET_TIMER" && Object.keys(metadata).length === 0) {
        metadata = {
          minutes: 0,
          hours: 0,
          days: 1,
          weeks: 0,
          months: 0,
          years: 0,
          nodeId: node.id,
        };
      }

      // Save the metadata
      handleSave(metadata);

      // Validate the node metadata
      const { isValid } = flowManager.validateNodeMetadata(node.id);

      // If not valid, show validation messages inline instead of a toast
      if (!isValid) {
        // Update the node with validation messages but don't show a toast
        // This will allow the main form validation to handle showing the toast
        setIsSaving(false);
        return;
      }

      // Update flowManager with the latest metadata
      flowManager.updateNodeMetadata(node.id, metadata);

      // Wait a moment to ensure flowManager has updated
      setTimeout(() => {
        // Update the parent form data with the latest metadata from flowManager
        updateParentFormData("save");
      }, 50); // Small delay to ensure flowManager has updated

      // Show success indicator
      setTimeout(() => {
        setIsSaving(false);
        setSaveSuccess(true);

        // Reset success indicator after a delay
        setTimeout(() => {
          setSaveSuccess(false);

          // Clear the active node ID
          flowManager.setActiveNodeId(null);

          // Close the modal
          onClose();
        }, 1000);
      }, 500);
    }, [methods, handleSave, node.id, updateParentFormData, onClose]);

    // Handle close button click - save the form values before closing
    const handleCloseClick = React.useCallback(() => {
      // Only process if we're not in the middle of switching nodes
      if (isSwitchingNodesRef.current) {
        onClose();
        return;
      }

      // Explicitly save the current form values
      saveCurrentFormValues();

      // Update the parent form data with the new metadata
      updateParentFormData("close");

      // Clear the active node ID
      flowManager.setActiveNodeId(null);

      // Call the onClose callback
      onClose();
    }, [saveCurrentFormValues, onClose, updateParentFormData]);

    // When the node ID changes, save the metadata for the previous node
    React.useEffect(() => {
      // Skip the effect on initial render
      if (isInitialRender.current) {
        return;
      }

      // If the node ID changes, save the metadata for the previous node
      if (nodeIdRef.current !== node.id) {
        // Mark that we're switching nodes to prevent data loss
        isSwitchingNodesRef.current = true;

        // Get the latest form values
        const currentFormValues = formValuesRef.current;
        if (currentFormValues) {
          const prevNodeKey = `node_${nodeIdRef.current}`;
          const metadata = currentFormValues[prevNodeKey]?.metadata;
          if (metadata) {
            // Update the flowManager's state with the final metadata for the previous node
            flowManager.updateNodeMetadata(nodeIdRef.current, metadata);

            // Update the parent form data with the new metadata
            updateParentFormData("node-change");
          }
        }

        // Update the ref with the new node ID after saving
        nodeIdRef.current = node.id;

        // After a short delay, mark that we're done switching nodes
        setTimeout(() => {
          isSwitchingNodesRef.current = false;
        }, 100);
      }
    }, [node.id, updateParentFormData]);

    // When the component unmounts (modal closes), ensure the metadata is saved
    React.useEffect(() => {
      const handleBeforeUnload = () => {
        // Save form values when the window is about to unload
        if (!isSwitchingNodesRef.current) {
          saveCurrentFormValues();
        }
      };

      // Add event listener for beforeunload
      window.addEventListener("beforeunload", handleBeforeUnload);

      return () => {
        // Clean up event listener
        window.removeEventListener("beforeunload", handleBeforeUnload);

        // Only save if we're not in the middle of switching nodes
        if (!isSwitchingNodesRef.current) {
          // Explicitly save the current form values when unmounting
          saveCurrentFormValues();

          // Update the parent form data with the new metadata on unmount
          updateParentFormData("unmount");
        }
      };
    }, [saveCurrentFormValues, updateParentFormData]);

    // Create a click handler for the container that prevents closing when clicking inside
    const handleContainerClick = React.useCallback((e: React.MouseEvent) => {
      // Prevent the click from propagating to parent elements
      e.stopPropagation();
    }, []);

    // Make the immediateFlushUpdates method available to external components
    React.useImperativeHandle(
      (node as any).ref,
      () => ({
        immediateFlushUpdates: saveCurrentFormValues
      }),
      [saveCurrentFormValues]
    );

    return (
      <div
        className="absolute top-5 right-0 max-h-[82%] h-full w-1/2 overflow-hidden rounded-lg border-2 border-gray-100 dark:border-gray-800 z-20"
        onClick={handleContainerClick}
        data-command-form="true">
        {/* Glass panel with modern styling */}
        <div className="h-full w-full bg-background/40 backdrop-blur-md border-l border-white/20 dark:border-white/10 shadow-xl flex flex-col">
          {/* Header with glossy effect */}
          <div className="p-4 pb-2 bg-gradient-to-r from-background/80 to-background/60 border-b border-white/10">
            <div className="flex justify-between items-center w-full">
              <h3 className="text-lg font-semibold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary-400">
                {config?.label || "Command Editor"}
              </h3>
              <div className="flex gap-1">
                <Tooltip content={saveSuccess ? "Saved!" : "Save changes"}>
                  <Button
                    color={saveSuccess ? "success" : "primary"}
                    variant="solid"
                    size="sm"
                    className="dark:bg-white/10 bg-gray-100/40 text-green-600 backdrop-blur-sm"
                    onPress={handleSaveClick}
                    isLoading={isSaving}
                    startContent={saveSuccess ? <Check size={18} /> : <Save size={18} />}>
                    Save
                  </Button>
                </Tooltip>
                <Tooltip content="Close">
                  <Button
                    isIconOnly
                    variant="flat"
                    size="sm"
                    className="bg-white/5 hover:bg-white/15 backdrop-blur-sm"
                    onPress={handleCloseClick}>
                    <X size={18} />
                  </Button>
                </Tooltip>
              </div>
            </div>
            <p className="text-sm text-default-500 mt-1">{config.description}</p>
          </div>

          {/* Content area with subtle glass effect */}
          <div className="flex-1 overflow-auto p-4 bg-gradient-to-b from-background/30 to-background/20">
            <FormProvider {...methods}>
              <div className="rounded-lg bg-white/5 dark:bg-black/5 backdrop-blur-sm p-3 border border-white/10 dark:border-white/5 shadow-inner">
                {CommandComponent ? (
                  <CommandComponent
                    command={node.type}
                    metadata={currentMetadata}
                    onSave={handleSave}
                    onDelete={() => { }}
                    index={0}
                    nodeId={node.id} // Pass node ID to the component
                    nodePath={`node_${node.id}`} // Pass the node path for form access
                  />
                ) : (
                  <div className="p-4 text-center text-default-500">No editor available for this command type.</div>
                )}
              </div>
            </FormProvider>
          </div>
        </div>
      </div>
    );
  },
  // Custom comparison function to prevent unnecessary rerenders
  (prevProps, nextProps) => {
    // Only rerender if the node ID changes or if the metadata has changed
    const prevMetadata = JSON.stringify(prevProps.node.data?.metadata);
    const nextMetadata = JSON.stringify(nextProps.node.data?.metadata);

    return prevProps.node.id === nextProps.node.id && prevMetadata === nextMetadata;
  }
);
