import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button } from "@heroui/react";
import { CircleX, Pencil, Plus, Trash } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import UniColorInput from "@rofodio/ui/uni-color-input";
import UniIconInput from "@rofodio/ui/uni-icon-input";
import UniTextInput from "@rofodio/ui/uni-text-input"
import { Step } from "@/types/milestone.type";
import { stepInputs, stepSchema } from "@/lib/schemas/milestoneSchema";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

const initialInputs = {
  label: "",
  style: {
    icon: "",
    bgColor: "#4A90E2",
    color: "#ffffff",
  },
};

type AddStepModal = {
  isOpen: boolean;
  onOpenChange: () => void;
  onClose: () => void;
  addStepHandler: (step: Step) => void;
  modifyStepHandler: (step: Step) => void;
  deleteStepHandler?: (step: Step) => void;
  currentStep?: Step;
};

export default function AddStepModal({
  isOpen,
  onOpenChange,
  onClose,
  addStepHandler,
  modifyStepHandler,
  deleteStepHandler,
  currentStep,
}: AddStepModal) {
  const {
    handleSubmit,
    register,
    reset,
    watch,
    formState: { errors },
  } = useForm<stepInputs>({
    resolver: zodResolver(stepSchema),
    defaultValues: currentStep || initialInputs,
  });

  const onSubmit = (data: stepInputs) => {
    if (!data.style.icon) {
      showErrorToast("Please select an icon");
      return;
    }
    if (currentStep) {
      modifyStepHandler(data as Step);
      toast.success("Step modified successfully");
    } else {
      addStepHandler(data as Step);
      toast.success("Step added successfully");
    }
    reset(initialInputs);
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        closeButton={
          <div>
            <CircleX className="w-6 h-6" />
          </div>
        }
        classNames={{
          backdrop: "bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20",
          closeButton: "top-[14px]",
          body: "border-t border-b py-5",
          footer: "flex justify-between gap-6",
        }}
        onClose={onClose}>
        <ModalContent>
          <>
            <ModalHeader className="flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <div className="border-2 dark:border-white border-[#101010] dark:text-white text-[#101010] rounded-sm w-6 h-6 flex place-items-center">
                  {currentStep ? <Pencil size={20} /> : <Plus />}
                </div>
                <h2 className="font-medium text-[20px]">{currentStep ? "Modify Step" : "Add New Step"}</h2>
                {currentStep && (
                  <Trash className="text-danger-500 cursor-pointer" onClick={() => deleteStepHandler?.(currentStep)} />
                )}
              </div>
            </ModalHeader>
            <ModalBody>
              <form>
                <div className="flex flex-col gap-4">
                  <UniTextInput
                    type="text"
                    label="Label"
                    placeholder="Milestone Label"
                    labelPlacement="outside"
                    isRequired
                    isInvalid={!!errors.label}
                    errorMessage={errors.label?.message}
                    {...register("label")}
                    value={watch("label")}
                  />
                  <UniIconInput
                    label="Icon"
                    isRequired
                    isInvalid={!!errors.style?.icon}
                    errorMessage={errors.style?.icon?.message}
                    {...register("style.icon")}
                    value={watch("style.icon")}
                  />
                  <UniColorInput
                    label="Background Color"
                    {...register("style.bgColor")}
                    value={watch("style.bgColor")}
                    isInvalid={!!errors.style?.bgColor}
                    errorMessage={errors.style?.bgColor?.message}
                  />
                  <UniColorInput
                    label="Text Color"
                    isRequired
                    isInvalid={!!errors.style?.color}
                    errorMessage={errors.style?.color?.message}
                    {...register("style.color")}
                    value={watch("style.color")}
                  />
                </div>
              </form>
            </ModalBody>
            <ModalFooter>
              <Button
                variant="bordered"
                onPress={onClose}
                className="flex-1 rounded-full dark:border-white border-[#101010] text-[#101010] dark:text-white">
                No
              </Button>
              <Button
                color="primary"
                onPress={() => handleSubmit(onSubmit)()}
                className="flex-1 rounded-full bg-primary-500">
                Save
              </Button>
            </ModalFooter>
          </>
        </ModalContent>
      </Modal>
    </>
  );
}
