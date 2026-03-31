import { useState } from 'react';
import type { UseFormReturn, FieldPath, FieldValues } from 'react-hook-form';

interface UseMultiStepFormProps<T extends FieldValues> {
  steps: Array<{
    id: number;
    title: string;
    fields?: FieldPath<T>[];
  }>;
  form: UseFormReturn<T>;
}

export function useMultiStepForm<T extends FieldValues>({ steps, form }: UseMultiStepFormProps<T>) {
  const [currentStep, setCurrentStep] = useState(1);

  const { trigger } = form;

  const goToNext = async () => {
    const currentStepConfig = steps.find(step => step.id === currentStep);
    let isStepValid = true;

    // If the current step has specific fields to validate, validate them
    if (currentStepConfig?.fields && currentStepConfig.fields.length > 0) {
      isStepValid = await trigger(currentStepConfig.fields);
    }

    if (isStepValid && currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }

    return isStepValid;
  };

  const goToPrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (stepNumber: number) => {
    if (stepNumber >= 1 && stepNumber <= steps.length) {
      setCurrentStep(stepNumber);
    }
  };

  const isFirstStep = currentStep === 1;
  const isLastStep = currentStep === steps.length;

  return {
    currentStep,
    goToNext,
    goToPrevious,
    goToStep,
    isFirstStep,
    isLastStep,
    totalSteps: steps.length,
  };
}
