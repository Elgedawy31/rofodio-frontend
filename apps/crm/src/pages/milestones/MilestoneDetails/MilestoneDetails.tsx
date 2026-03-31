import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@heroui/button";
import { Plus } from "lucide-react";
import { Controller, SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Container from "@rofodio/ui/container";
import AutomationHeader from "@/components/client/AutomationHeader/AutomationHeader";
import UniTextInput from "@rofodio/ui/uni-text-input"
import { Step, Milestone } from "@/types/milestone.type";

import toast from "react-hot-toast";
import {
    useMilestone,
    useUpdateMilestone,
} from "@/lib/actions/milestones.actions";
import {
    milestoneInputs,
    milestoneSchema,
} from "@/lib/schemas/milestoneSchema";
import MilestoneUsage, {
    MilestoneUsageRef,
} from "@/pages/ComponentTester/components/MilestoneUsage";
import { useCategories } from "@/lib/actions/categories.actions";
import useHandleSteps from "@/hooks/useHandleSteps";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import NoDataMsg from "@rofodio/ui/no-data";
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

function MilestoneDetails() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const milestoneRef = useRef<MilestoneUsageRef>(null);
    const { handleUpdateSteps, isUploading } = useHandleSteps();

    const { data: milestoneData, isPending: isLoading } = useMilestone(id ?? "");
    const { updateMilestone, isPending: isUpdating } = useUpdateMilestone(
        id ?? ""
    );
    const { data: categoriesData } = useCategories({});

    const [steps, setSteps] = useState<Step[]>([]);
    const [categories, setCategories] = useState<
        { label: string; value: string }[]
    >([]);

    const {
        control,
        handleSubmit,
        register,
        reset,
        formState: { errors },
    } = useForm<milestoneInputs>({
        resolver: zodResolver(milestoneSchema),
        mode: "all",
        reValidateMode: "onChange",
        defaultValues: {
            name: "",
            description: "",
            category: "",
        },
    });

    useEffect(() => {
        if (milestoneData?.data) {
            const milestone = milestoneData.data as Milestone;
            reset({
                name: milestone.name,
                description: milestone.description || "",
                category: milestone?.category?._id || "-",
            });
            setSteps(milestone.steps || []);
        }
    }, [milestoneData, reset]);

    useEffect(() => {
        if (categoriesData?.data) {
            setCategories(
                categoriesData.data.map((category) => ({
                    label: category?.name,
                    value: category?._id,
                }))
            );
        }
    }, [categoriesData]);

    useEffect(() => {
        if (!id) {
            navigate(`${mainPath}/automation?activeTab=milestones`)
        }
    }, [id, navigate]);

    const onSubmit: SubmitHandler<milestoneInputs> = async (data) => {
        try {
            const updatedSteps = await handleUpdateSteps(milestoneRef);

            if (updatedSteps.length < 2) {
                showErrorToast("At least 2 steps are required");
                return;
            }

            await updateMilestone({
                name: data.name,
                category: data.category,
                description: data.description,
                steps: updatedSteps,
            });
            toast.success("Milestone updated successfully");
            navigate(`${mainPath}/automation?activeTab=milestones`)
        } catch (error) {
            console.error("Error updating milestone:", error);
            showErrorToast("Failed to update milestone");
        }
    };

    if (isLoading) return <LoadingSpinner notScreenSize={true} />;

    if (!milestoneData?.data) return <NoDataMsg />;

    return (
        <Container>
            <CardContainer>
                <AutomationHeader title="Milestone Details" />
                <div className="w-full rounded-lg py-6">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                            <div className="col-span-1">
                                <Controller
                                    name="name"
                                    control={control}
                                    render={({ field }) => (
                                        <UniTextInput
                                            type="text"
                                            label="Title"
                                            placeholder="Milestone Title"
                                            labelPlacement="outside"
                                            isRequired
                                            isInvalid={!!errors.name}
                                            errorMessage={errors.name?.message}
                                            {...register("name")}
                                            value={field.value}
                                            onChange={field.onChange}
                                        />
                                    )}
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
                                            // placeholder={!field.value ? "Category is deleted or not found" : "Select category"}
                                            placeholder="Category name"
                                            labelPlacement="outside"
                                            isRequired
                                            isInvalid={!!errors.category}
                                            errorMessage={errors.category?.message}
                                            options={categories}
                                            value={field.value || ""}
                                            onChange={field.onChange}
                                        // isDisabled={!field.value}
                                        />
                                    )}
                                />
                            </div>
                        </div>

                        <div>
                            <Controller
                                name="description"
                                control={control}
                                render={({ field }) => (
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
                                        value={field.value}
                                        onChange={field.onChange}
                                    />
                                )}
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
                                    onPress={() => {
                                        setSteps((prev) => [
                                            ...prev,
                                            {
                                                ...newStepInitialData,
                                                id: genID(),
                                                order: steps.length + 1,
                                            },
                                        ]);
                                        milestoneRef.current?.handleStepClick({
                                            ...newStepInitialData,
                                            id: genID(),
                                            order: steps.length + 1,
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
                                isLoading={isUpdating || isUploading}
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

export default MilestoneDetails;