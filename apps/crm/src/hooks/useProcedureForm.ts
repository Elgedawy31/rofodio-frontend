import { useState, useRef, useMemo, useCallback } from "react";
import {
  useForm,
  useFieldArray,
  type UseFormReturn,
  UseFormSetValue,
  UseFormGetValues,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Path, PathValue } from "react-hook-form";
import {
  type CommandAction,
  type CommandType,
  generateCommandId,
} from "../pages/automation/tabs/procedures/types/commands";
import {
  procedureSchema,
  type ProcedureSchema,
} from "../lib/schemas/procedure.schema";

export interface UseProcedureFormProps {
  onSubmit: (data: ProcedureSchema) => void;
  initialData?: ProcedureSchema;
}

export interface UseProcedureFormReturn {
  formMethods: UseFormReturn<ProcedureSchema>;
  actionFields: CommandAction[];
  removeAction: (index: number) => void;
  moveAction: (from: number, to: number) => void;
  isCommandSelectorOpen: boolean;
  setIsCommandSelectorOpen: (open: boolean) => void;
  selectedCommandIndex: number | null;
  handleCommandSelect: (command: CommandType) => void;
  handleCommandEdit: (index: number) => void;
  handleCommandSave: (index: number, metadata: Record<string, unknown>) => void;
}

export function useProcedureForm({
  onSubmit,
  initialData,
}: UseProcedureFormProps): UseProcedureFormReturn {
  const [isCommandSelectorOpen, setIsCommandSelectorOpen] = useState(false);
  const [selectedCommandIndex, setSelectedCommandIndex] = useState<
    number | null
  >(null);

  // Use a ref to track if a submission is in progress
  const isSubmittingRef = useRef(false);

  const methods = useForm<ProcedureSchema>({
    resolver: zodResolver(procedureSchema),
    defaultValues: initialData || {
      name: "",
      description: "",
      // category: "General",
      actions: [],
    },
    mode: "onChange",
  });

  const {
    fields: actionFields,
    remove: removeAction,
    move: moveAction,
    append: appendAction,
    update: updateAction,
  } = useFieldArray({
    control: methods.control,
    name: "actions",
  });

  const handleCommandSelect = (command: CommandType) => {
    const newCommand: CommandAction = {
      id: generateCommandId(),
      command,
      order: actionFields.length + 1, // Add order field
      metadata: {},
      component: {
        name: command,
        props: {},
      },
    };
    appendAction(newCommand);
    setIsCommandSelectorOpen(false);
  };

  const handleCommandEdit = (index: number) => {
    setSelectedCommandIndex(index === selectedCommandIndex ? null : index);
  };

  const handleCommandSave = (
    index: number,
    metadata: Record<string, unknown>
  ) => {
    const action = actionFields[index];
    updateAction(index, {
      ...action,
      metadata,
    });
  };

  // Create a wrapped version of formMethods that includes our custom submit handler
  const formMethods: UseFormReturn<ProcedureSchema> = {
    ...methods,
    handleSubmit: (handler) =>
      methods.handleSubmit((data) => {
        // Prevent multiple submissions
        if (isSubmittingRef.current) {
          // console.log("Form submission already in progress in useProcedureForm, ignoring duplicate submit");
          return;
        }

        // Set the submitting flag
        isSubmittingRef.current = true;

        try {
          // Ensure all actions have proper order before submitting
          const updatedData = {
            ...data,
            actions: data.actions.map((action, index) => ({
              ...action,
              order: index + 1,
            })),
          };

          // Call the onSubmit callback
          onSubmit(updatedData);

          // Call the handler if provided
          if (handler) {
            handler(updatedData);
          }
        } finally {
          // Reset the submitting flag after a short delay
          setTimeout(() => {
            isSubmittingRef.current = false;
          }, 500);
        }
      }),
  };

  return {
    formMethods,
    actionFields: actionFields as CommandAction[],
    removeAction,
    moveAction,
    isCommandSelectorOpen,
    setIsCommandSelectorOpen,
    selectedCommandIndex,
    handleCommandSelect,
    handleCommandEdit,
    handleCommandSave,
  };
}

/**
 * Type for form data structure used in procedure commands
 */
type FormData = {
  actions: Array<{
    command: string;
    metadata: Record<string, unknown>;
  }>;
  [key: string]: any; // Support for node-specific namespaces
};

/**
 * Interface for the parameters required by the usePro hook
 */
interface UseProParams {
  /** The index of the current action in the form */
  index: number | undefined;
  /** Stable reference to metadata to prevent unnecessary rerenders */
  stableMetadata: Record<string, unknown>;
  /** Function to call when metadata is updated */
  onSave: (metadata: Record<string, unknown>) => void;
  /** Function to set form values */
  setValue: UseFormSetValue<FormData>;
  /** Function to get current form values */
  getValues: UseFormGetValues<FormData>;
  /** Base path for form values (default: 'actions.${index}.metadata') */
  basePath?: string;
  /** Debounce timeout for input changes in milliseconds (default: 300) */
  debounceTimeout?: number;
}

export function useProFormUpdate({
  index,
  stableMetadata,
  onSave,
  setValue,
  getValues,
  basePath,
  debounceTimeout = 300,
}: UseProParams) {
  // Calculate the actual base path based on the index
  const actualBasePath = useMemo(() => {
    return (
      basePath || (typeof index === "number" ? `actions.${index}.metadata` : "")
    );
  }, [basePath, index]);

  // Use a ref to batch metadata updates
  const pendingUpdatesRef = useRef<Record<string, unknown>>({});
  const updateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSavingRef = useRef<boolean>(false);

  /**
   * Flushes pending updates to the parent component
   *
   * This function gets all current form values, combines them with pending updates,
   * and calls onSave with the updated metadata.
   */
  const flushUpdates = useCallback(() => {
    if (Object.keys(pendingUpdatesRef.current).length === 0) return;

    if (!actualBasePath) {
      pendingUpdatesRef.current = {};
      return;
    }

    // Set saving flag to prevent recursive calls
    if (isSavingRef.current) {
      // console.log("Already saving, skipping duplicate flush");
      return;
    }

    isSavingRef.current = true;

    try {
      // Get all current form values to ensure we have the complete state
      // We need to use the basePath for getValues
      const metadataPath = actualBasePath;
      const currentFormValues =
        (getValues(metadataPath as Path<FormData>) as Record<
          string,
          unknown
        >) || {};

      // Create updated metadata object with all form values and pending updates
      const updatedMetadata = {
        ...stableMetadata,
        ...currentFormValues,
        ...pendingUpdatesRef.current,
      };

      // console.log(`flushUpdates for ${metadataPath}`, updatedMetadata);

      // Call onSave with the updated metadata
      onSave(updatedMetadata);

      // Clear pending updates
      pendingUpdatesRef.current = {};
      updateTimeoutRef.current = null;
    } finally {
      // Clear the saving flag
      isSavingRef.current = false;
    }
  }, [actualBasePath, stableMetadata, onSave, getValues]);

  /**
   * Handles input value changes with debounce to reduce updates
   *
   * @param field - The field name to update
   * @param value - The new value for the field
   */
  const handleInputChange = useCallback(
    (field: string, value: unknown) => {
      if (!actualBasePath) return;

      // Create the full path for the field
      const fullPath = `${actualBasePath}.${field}` as const;

      // Update the form state immediately
      // We need to cast the path to the expected type for setValue
      setValue(
        fullPath as Path<FormData>,
        value as PathValue<FormData, Path<FormData>>,
        { shouldDirty: true }
      );

      // Add to pending updates
      pendingUpdatesRef.current[field] = value;

      // Clear existing timeout
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }

      // Set new timeout to flush updates
      updateTimeoutRef.current = setTimeout(flushUpdates, debounceTimeout);
    },
    [setValue, flushUpdates, actualBasePath, debounceTimeout]
  );

  /**
   * Handles select element changes
   *
   * This function immediately flushes updates to ensure conditional rendering works
   *
   * @param field - The field name to update
   * @param value - The new value for the field
   */
  const handleSelectChange = useCallback(
    (field: string, value: unknown) => {
      if (!actualBasePath) return;

      // Create the full path for the field
      const fullPath = `${actualBasePath}.${field}` as const;

      // Update the form state
      // We need to cast the path to the expected type for setValue
      setValue(
        fullPath as Path<FormData>,
        value as PathValue<FormData, Path<FormData>>,
        { shouldDirty: true }
      );

      // Add to pending updates
      pendingUpdatesRef.current[field] = value;

      // Get all current form values to ensure we have the complete state
      // We need to use the basePath format for getValues
      const metadataPath = actualBasePath;
      const currentFormValues =
        (getValues(metadataPath as Path<FormData>) as Record<
          string,
          unknown
        >) || {};

      // Update pendingUpdatesRef with all current form values to ensure nothing is lost
      pendingUpdatesRef.current = {
        ...currentFormValues,
        [field]: value,
      };

      // Flush updates immediately for select changes to ensure conditional rendering works
      flushUpdates();
    },
    [setValue, flushUpdates, getValues, actualBasePath]
  );

  // Enhanced version: Immediately flush updates that guarantees synchronous saving
  const immediateFlushUpdates = useCallback(() => {
    if (!actualBasePath) {
      pendingUpdatesRef.current = {};
      return;
    }

    // Clear any pending timeout
    if (updateTimeoutRef.current) {
      clearTimeout(updateTimeoutRef.current);
      updateTimeoutRef.current = null;
    }

    // Set saving flag to prevent recursive calls
    if (isSavingRef.current) {
      // console.log("Already saving in immediateFlushUpdates, skipping");
      return;
    }

    isSavingRef.current = true;

    try {
      // Get all current form values to ensure we have the complete state
      const metadataPath = actualBasePath;
      // console.log(`immediateFlushUpdates getting values from ${metadataPath}`);

      // Safely get form values with error handling
      let currentFormValues = {};
      try {
        currentFormValues =
          (getValues(metadataPath as Path<FormData>) as Record<
            string,
            unknown
          >) || {};
      } catch (error) {
        console.warn(`Error getting form values from ${metadataPath}:`, error);
      }

      // Create updated metadata object with all form values and pending updates
      const updatedMetadata = {
        ...stableMetadata,
        ...currentFormValues,
        ...pendingUpdatesRef.current,
      };

      // console.log(`immediateFlushUpdates for ${metadataPath}`, updatedMetadata);

      // Call onSave with the updated metadata in a try/catch block
      try {
        onSave(updatedMetadata);
      } catch (error) {
        console.error(`Error saving metadata in immediateFlushUpdates:`, error);
      }

      // Clear pending updates
      pendingUpdatesRef.current = {};
    } finally {
      // Clear the saving flag
      isSavingRef.current = false;
    }
  }, [actualBasePath, stableMetadata, onSave, getValues]);

  return {
    pendingUpdatesRef,
    updateTimeoutRef,
    flushUpdates,
    immediateFlushUpdates,
    handleInputChange,
    handleSelectChange,
  };
}
