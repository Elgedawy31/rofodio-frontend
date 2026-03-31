import { useCallback } from "react";
import { useProcedure } from "../contexts/ProcedureContext";

export function useParamInsertion() {
  const {
    selectedCommandIndex,
    handleCommandSave,
    actionFields,
    lastFocusedInput,
  } = useProcedure();

  const insertParam = useCallback(
    (paramName: string) => {
      if (
        selectedCommandIndex === null ||
        !actionFields[selectedCommandIndex]
      ) {
        return;
      }

      const action = actionFields[selectedCommandIndex];
      const metadata = action.metadata;

      // Use the last focused input instead of current active element
      if (!lastFocusedInput) {
        return;
      }

      // Get the field name from the input's name attribute
      const fieldName = lastFocusedInput.name;
      // console.log({lastFocusedInput})
      if (!fieldName) return;

      // Get the current value and cursor position
      const currentValue = lastFocusedInput.value || "";
      const start = lastFocusedInput.selectionStart ?? currentValue.length;
      const end = lastFocusedInput.selectionEnd ?? currentValue.length;

      // Create the param text with proper formatting
      const paramText = `{{${paramName}}}`;

      // Create the new value by combining:
      // 1. Text before cursor
      // 2. Param text
      // 3. Text after cursor
      const newValue =
        currentValue.slice(0, start) + paramText + currentValue.slice(end);

      // Store the current input and cursor position
      const element = lastFocusedInput;
      const newCursorPos = start + paramText.length;

      // Update the metadata
      handleCommandSave(selectedCommandIndex, {
        ...metadata,
        [fieldName]: newValue,
      });

      // After React re-renders, restore focus and cursor position
      queueMicrotask(() => {
        element.focus();
        element.setSelectionRange(newCursorPos, newCursorPos);
      });
    },
    [selectedCommandIndex, actionFields, handleCommandSave, lastFocusedInput]
  );

  return { insertParam };
}
