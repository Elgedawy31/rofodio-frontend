import { useState, forwardRef, useImperativeHandle, useEffect } from "react";
import { Step } from "@/types/milestone.type";
import AddModal from "@rofodio/ui/add-modal";
import StepDetailsForm from "@rofodio/ui/step-details-form";
import UniMilestone from "@rofodio/ui/uni-milestone";
import { genID } from "@/utils/general";
import { useMediaQuery } from "@/hooks/useMediaQuery";

export interface MilestoneUsageRef {
  getStepsData: () => FormData;
  handleStepClick: (step: Step) => void;
}

interface Props {
  steps: Step[];
  setSteps: (steps: Step[]) => void;
  isEditable?: boolean;
}

const MilestoneUsage = forwardRef<MilestoneUsageRef, Props>(({ steps, setSteps, isEditable = true }, ref) => {
  const isMobile = useMediaQuery("(max-width: 640px)");
  const isTablet = useMediaQuery("(max-width: 768px)");

  const [isOpen, setIsOpen] = useState(false);
  const [selectedStep, setSelectedStep] = useState<Step | null>(null);
  const [editingStep, setEditingStep] = useState<Step | null>(null);
  const [stepImages] = useState<Map<string, File>>(new Map());
  const [blobUrls] = useState<Map<number, string>>(new Map());
  const [nextId, setNextId] = useState(() => {
    return genID();
  });

  // Cleanup blob URLs when component unmounts
  useEffect(() => {
    return () => {
      // Cleanup all blob URLs
      blobUrls.forEach((url) => {
        if (url.startsWith("blob:")) {
          URL.revokeObjectURL(url);
        }
      });
    };
  }, []);

  useImperativeHandle(ref, () => ({
    getStepsData: () => {
      const formData = new FormData();
      formData.append("steps", JSON.stringify(steps));
      stepImages.forEach((file, stepId) => {
        formData.append(`${stepId}_image`, file);
      });
      return formData;
    },
    handleStepClick,
  }));

  const onClose = () => {
    setIsOpen(false);
    setEditingStep(null);
    // Clear any temporary images for this step
    if (selectedStep) {
      stepImages.delete(selectedStep.id as string);
    }
  };

  const onSave = () => {
    if (editingStep) {
      // Update the steps state with the edited step
      const updatedSteps = steps.map((step: Step) => (step.id === editingStep.id ? editingStep : step));
      setSteps(updatedSteps);
    }
    setIsOpen(false);
    setEditingStep(null);
  };
  // console.log({steps})
  const handleStepClick = (step: Step) => {
    // if (!isEditable) return;
    // Find the current version of the step from steps array
    const currentStep = steps.find((s) => s.id === step.id);
    if (!isEditable && currentStep) {
      const updatedStep = { ...currentStep, completed: !currentStep.completed };
      const updatedSteps = steps.map((step: Step) => (step.id === currentStep.id ? updatedStep : step));
      setSteps(updatedSteps);
      return;
    }
    setSelectedStep(currentStep || step);
    setEditingStep(currentStep || step); // Initialize editing step
    setIsOpen(true);
  };

  const handleStepUpdate = (updatedStep: Step | null, imageFile?: File, closeModal: boolean = true) => {
    if (updatedStep === null && selectedStep) {
      // Handle step deletion
      const deletedStepOrder = selectedStep.order;
      const remainingSteps = steps.filter((step: Step) => step.id !== selectedStep.id);

      // Update orders of remaining steps
      const updatedSteps = remainingSteps.map((step: Step) => ({
        ...step,
        order: step.order > deletedStepOrder ? step.order - 1 : step.order,
      }));

      setSteps(updatedSteps);
      // // Update nextId if we deleted the step with the highest ID
      // if (selectedStep.id === nextId - 1) {
      //   setNextId();
      // }

      if (closeModal) {
        onClose();
      }
      return;
    }

    if (updatedStep && imageFile) {
      stepImages.set(updatedStep.id as string, imageFile);
    }

    // Update only the editing step if it exists
    if (updatedStep) {
      // If this is a new step, assign it the next available ID
      if (!updatedStep.id) {
        updatedStep.id = nextId;
        setNextId(nextId + 1);
      }
      setEditingStep(updatedStep);

      if (closeModal) {
        onSave(); // Save changes when explicitly requested
      }
    }
  };

  const handleStepsReorder = (reorderedSteps: Step[]) => {
    // if (!isEditable) return;
    setSteps(reorderedSteps);
  };

  return (
    <div className="w-full">
      <UniMilestone steps={steps} onStepClick={handleStepClick} onStepsReorder={handleStepsReorder}
        isMobile={isMobile}
        isTablet={isTablet} />

      {selectedStep && editingStep && (
        <AddModal
          isOpen={isOpen}
          onClose={onClose}
          onSave={onSave}
          title={`Edit Step: ${selectedStep.label}`}
          size="lg">
          <StepDetailsForm
            key={`step-${editingStep.id}-${editingStep.image?.name}`}
            step={editingStep}
            onUpdate={handleStepUpdate}
          />
        </AddModal>
      )}
    </div>
  );
});

MilestoneUsage.displayName = "MilestoneUsage";

export default MilestoneUsage;
