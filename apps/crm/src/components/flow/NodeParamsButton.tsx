import React from "react";
import { ParamsList } from "./ParamsList";
import { useProcedure } from "@/contexts/ProcedureContext";

interface NodeParamsButtonProps {
  className?: string;
}

export function NodeParamsButton({ className }: NodeParamsButtonProps) {
  const { lastFocusedInput } = useProcedure();

  const handleParamSelect = (param: string) => {
    if (!lastFocusedInput) return;

    const input = lastFocusedInput;
    const start = input.selectionStart || 0;
    const end = input.selectionEnd || 0;
    const currentValue = input.value;
    const newValue = currentValue.substring(0, start) + param + currentValue.substring(end);

    // Update the input value
    if (input instanceof HTMLInputElement) {
      input.value = newValue;
      // Trigger change event to update form state
      input.dispatchEvent(new Event("input", { bubbles: true }));
    } else if (input instanceof HTMLTextAreaElement) {
      input.value = newValue;
      // Trigger change event to update form state
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }

    // Restore focus and update cursor position
    requestAnimationFrame(() => {
      if (!input) return;
      input.focus();
      const newCursorPos = start + param.length;
      input.setSelectionRange(newCursorPos, newCursorPos);
    });
  };

  return (
    <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
      {/* @ts-ignore */}
      <ParamsList onSelect={handleParamSelect} buttonClassName="bg-primary text-white shadow-lg" />
    </div>
  );
}
