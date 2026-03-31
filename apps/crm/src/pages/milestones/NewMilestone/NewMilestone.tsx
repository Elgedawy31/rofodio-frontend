import { useEffect, useRef, useState } from "react";
import MilestoneUsage, {
  MilestoneUsageRef,
} from "@/pages/ComponentTester/components/MilestoneUsage";
import { useNavigate } from "react-router-dom";
import { Button } from "@heroui/button";
import { Plus } from "lucide-react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Step } from "@/types/milestone.type";

import Container from "@rofodio/ui/container";
import AutomationHeader from "@/components/client/AutomationHeader/AutomationHeader";
import UniTextInput from "@rofodio/ui/uni-text-input"
import toast from "react-hot-toast";
import { useCreateMilestone } from "@/lib/actions/milestones.actions";
import {
  milestoneInputs,
  milestoneSchema,
} from "@/lib/schemas/milestoneSchema";
import { useCategories } from "@/lib/actions/categories.actions";
import useHandleSteps from "@/hooks/useHandleSteps";
import { genID } from "@/utils/general";
import CardContainer from "@rofodio/ui/card-container";
import { mainPath } from "@/types/constants";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

const newStepInitialData = {
  label: "add",
  style: {
    icon: "FaCheckDouble",
    bgColor: "#4A90E2",
    color: "#ffffff",
  },
  optional: false,
  completed: false,
  image: undefined,
};

function NewMilestone() {
  const navigate = useNavigate();
  const [steps, setSteps] = useState<Step[]>([]);
  const [categories, setCategories] = useState<
    { label: string; value: string }[]
  >([]);

  const { isPending: isCreating, createMilestone } = useCreateMilestone();
  const { data: categoriesData } = useCategories({});
  const milestoneRef = useRef<MilestoneUsageRef>(null);
  const { handleUpdateSteps, isUploading } = useHandleSteps();

  const {
    control,
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<milestoneInputs>({
    resolver: zodResolver(milestoneSchema),
    mode: "all",
    reValidateMode: "onChange",
    defaultValues: {
      name: "",
      description: "",
      category: "development",
    },
  });

  const onSubmit: SubmitHandler<any> = async (data: milestoneInputs) => {
    try {
      // Update steps with new image URLs
      if (!milestoneRef.current) return;
      const updatedSteps = await handleUpdateSteps(milestoneRef);

      // logger.log("All steps after update:", updatedSteps);
      if (updatedSteps.length < 2) {
        showErrorToast("At least 2 steps are required");
        return;
      }
      await createMilestone({
        category: data.category,
        description: data.description,
        name: data.name,
        steps: updatedSteps,
      });
      toast.success("Milestone created successfully");
      navigate(`${mainPath}/automation?activeTab=milestones`)
    } catch (error) {
      console.error("Error creating milestone:", error);
      showErrorToast("Failed to create milestone");
    }
  };

  useEffect(() => {
    if (categoriesData) {
      setCategories(
        categoriesData.data?.map((category) => ({
          label: category?.name,
          value: category?._id,
        }))
      );
    }
  }, [categoriesData]);

  return (
    <Container>
      <CardContainer>
        <AutomationHeader title="Create New Milestone" />
        <div className="w-full rounded-lg py-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div className="col-span-1">
                <UniTextInput
                  type="text"
                  label="Title"
                  placeholder="Milestone Title"
                  labelPlacement="outside"
                  isRequired
                  isInvalid={!!errors.name}
                  errorMessage={errors.name?.message}
                  {...register("name")}
                />
              </div>

              <div className="col-span-1">
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <UniTextInput
                      type="select"
                      label="Category"
                      placeholder="Category name"
                      labelPlacement="outside"
                      isRequired
                      isInvalid={!!errors.category}
                      errorMessage={errors.category?.message}
                      options={categories}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
            </div>

            <div>
              <UniTextInput
                type="textarea"
                label="Description"
                placeholder="Milestone Description"
                labelPlacement="outside"
                isRequired
                isInvalid={!!errors.description}
                errorMessage={errors.description?.message}
                minRows={3}
                {...register("description")}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex justify-between items-center col-span-2">
                <p className="font-semibold text-[#101010] dark:text-white">
                  Milestone Steps
                </p>
                <Button
                  color="primary"
                  radius="full"
                  className="h-[48px] w-[148px]"
                  startContent={
                    <div className="border-2 rounded-sm w-6 h-6 flex place-items-center">
                      <Plus />
                    </div>
                  }
                  // onPress={onOpen}
                  onPress={() => {
                    const stepID = genID();
                    const stepOrder = steps.length + 1;
                    setSteps((prev) => [
                      ...prev,
                      {
                        ...newStepInitialData,
                        id: stepID,
                        order: stepOrder,
                      },
                    ]);
                    milestoneRef.current?.handleStepClick({
                      ...newStepInitialData,
                      id: stepID,
                      order: stepOrder,
                    });
                  }}
                >
                  Add Step
                </Button>
              </div>
              <div
                className={`col-span-2 min-h-[177px] border-2 dark:border-default-200 rounded-[8px] ${steps?.length === 0 ? "flex items-center justify-center" : ""
                  }`}
              >
                {steps?.length > 0 ? (
                  <MilestoneUsage
                    steps={steps}
                    setSteps={setSteps}
                    ref={milestoneRef}
                  />
                ) : (
                  <p className="font-medium dark:text-gray-200 text-[#525253]">
                    There are no steps yet.
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <Button
                variant="bordered"
                radius="full"
                onPress={() =>
                  navigate(`${mainPath}/automation?activeTab=milestones`)
                }
                className="h-[48px] w-[156px] bg-[#F6F8FC] text-[#101010]"
              >
                Cancel
              </Button>
              <Button
                color="primary"
                type="submit"
                radius="full"
                className="h-[48px] w-[156px]"
                isLoading={isCreating || isUploading}
                isDisabled={steps?.length === 0}
              >
                Save
              </Button>
            </div>
          </form>
        </div>
      </CardContainer>
    </Container>
  );
}

export default NewMilestone;