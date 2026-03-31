import {
    forwardRef,
    useEffect,
    useImperativeHandle,
    useMemo,
    useRef,
    useState,
} from "react";
import toast from "react-hot-toast";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import UniTextInput from "@rofodio/ui/uni-text-input"
import { contactInputs, contactSchema } from "@/lib/schemas/contactSchema";

import UniCircleUpload, {
    CircleFile,
} from "@rofodio/ui/uni-circle-upload";

import { Step } from "@/types/milestone.type";
import MilestoneUsage, {
    MilestoneUsageRef,
} from "@/pages/ComponentTester/components/MilestoneUsage";
import { Button } from "@heroui/button";
import { Plus } from "lucide-react";
import Contact from "@/types/contact.type";
import { useMilestones } from "@/lib/actions/milestones.actions";
import { useTags } from "@/lib/actions/tags.actions";
import { useStatuses } from "@/lib/actions/status.actions";

import { sc } from "@rofodio/types/productivity-constants";
import { useUploadMedia } from "@/lib/actions/upload.actions";
import useHandleSteps from "@/hooks/useHandleSteps";
import { genID } from "@/utils/general";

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

type StateKey = keyof typeof sc;

const states = Object.keys(sc).map((state) => ({
    label: state,
    value: state,
}));

type FormProps = {
    contact?: Contact;
    onSave: (data: contactInputs) => void;
};
export interface ContactFormRef {
    submitForm: () => void;
    isLoading: boolean;
}

const EditContactForm = forwardRef<ContactFormRef, FormProps>(
    ({ contact, onSave }, ref) => {
        const milestoneRef = useRef<MilestoneUsageRef>(null);

        const [cities, setCities] = useState<
            Array<{ label: string; value: string }>
        >([]);
        const [profileImage, setProfileImage] = useState<CircleFile | null>(null);
        const [steps, setSteps] = useState<Step[]>([]);

        const { uploadMedia, isPending: isUploadingProfile } = useUploadMedia();
        const { handleUpdateSteps, isUploading } = useHandleSteps();

        const { data: tags } = useTags({ page: 1, limit: 100 });
        const tagOptions = tags?.data.map((tag) => ({
            value: tag.id,
            label: tag.name,
        }));

        const { data: milestonesData } = useMilestones({ page: 1, limit: 100 });
        const milestones = useMemo(
            () => milestonesData?.data || [],
            [milestonesData?.data]
        );
        const milestoneOptions = useMemo(
            () =>
                milestones.map((milestone) => ({
                    label: milestone?.name,
                    value: milestone?._id,
                })),
            [milestones]
        );

        const { data: allStatus } = useStatuses({
            page: 1,
            limit: 1000,
        });
        const statusesOptions = useMemo(
            () =>
                allStatus?.data.map((status) => ({
                    label: status?.name,
                    value: status?.id,
                })),
            [allStatus?.data]
        );

        const {
            handleSubmit,
            register,
            watch,
            setValue,
            control,
            formState: { errors },
        } = useForm<contactInputs>({
            resolver: zodResolver(contactSchema),
            defaultValues: {
                name: {
                    first: contact?.name?.first || "",
                    second: contact?.name?.second || "",
                    last: contact?.name?.last || "",
                    title: (contact?.name?.title as "Mr") || "Mr",
                },
                contacts: {
                    phone: contact?.contacts?.phone || contact?.contacts?.mobile || "",
                    email: contact?.contacts?.email || "",
                    work: contact?.contacts?.work || "",
                },
                address: {
                    line1: contact?.address?.line1 || "",
                    line2: contact?.address?.line2 || "",
                    zipCode: contact?.address?.zipCode || "",
                    city: contact?.address?.city || "",
                    country: "USA",
                    state: contact?.address?.state || "",
                },
                image: contact?.image || null,
                status: contact?.status?.id || null,
                tags: contact?.tags?.map((tag) => tag.id) || [],
                position: contact?.position || "",
                company: contact?.company || "",
                industry: contact?.industry || "",
                type: (contact?.type as "CLIENT") || "CLIENT",
                milestone: contact?.milestone?._id || null,
            },
        });

        const onSubmit = async (data: contactInputs) => {

            // try {
            if (!milestoneRef.current && selectedMilestone) return;
            // toast.success("Steps and images saved successfully");

            let milestoneToSubmit;
            if (selectedMilestone && contact?.milestone?._id === selectedMilestone) {
                const updatedSteps = await handleUpdateSteps(milestoneRef);
                // If the selected milestone is the same as the contact's existing milestone
                milestoneToSubmit = {
                    ...contact?.milestone,
                    steps: updatedSteps,
                };
            } else if (selectedMilestone) {
                const updatedSteps = await handleUpdateSteps(milestoneRef);
                // Find the new milestone
                const newMilestone = milestones.find(
                    (milestone) => milestone?._id === selectedMilestone
                );
                // Add null/undefined check and provide a fallback
                if (newMilestone) {
                    milestoneToSubmit = {
                        ...newMilestone,
                        steps: updatedSteps,
                    };
                } else {
                    // Fallback or error handling
                    milestoneToSubmit = {
                        _id: selectedMilestone,
                        steps: updatedSteps,
                        // Add other required fields if necessary
                    };
                }
            } else {
                milestoneToSubmit = null
            }
            // Prepare final data for submission
            let newData = {
                ...data,
                milestone: milestoneToSubmit,
            };
            // Handle image upload if a new image is selected
            if (profileImage?.file instanceof File) {
                const formData = new FormData();
                formData.append("image", profileImage?.file);
                const { data } = await uploadMedia(formData);
                newData = { ...newData, image: data };
            }
            // @ts-expect-error ignore

            onSave(newData);
            // } catch (error) {
            //     console.error("Error saving steps:", error);
            //     showErrorToast("Failed to save steps and images");
            // }
        };

        const selectedMilestone = watch("milestone");
        const contactPhoto = watch("image");

        useEffect(() => {
            // Check if there's an initial milestone associated with the contact
            if (contact?.milestone && contact?.milestone?._id === selectedMilestone) {
                // Use the milestone from the contact directly
                setSteps(contact?.milestone?.steps || []);
            } else if (selectedMilestone) {
                // Fallback to finding the milestone from the list
                const milestone = milestones.find(
                    (milestone) => milestone?._id === selectedMilestone
                );
                if (milestone) {
                    setSteps(milestone?.steps);
                }
            } else {
                setSteps([]);
            }
        }, [selectedMilestone, contact, milestones]);

        const selectedState = watch("address.state");

        useEffect(() => {
            if (selectedState) {
                const cities = sc[selectedState as StateKey] || [];
                setCities(
                    cities.map((city) => ({
                        label: city,
                        value: city,
                    }))
                );
            } else {
                setCities([]);
                setValue("address.city", "");
            }
        }, [selectedState, setValue]);

        useImperativeHandle(ref, () => ({
            submitForm: () => {
                handleSubmit(onSubmit)();
            },
            isLoading: isUploading || isUploadingProfile,
        }));
        const handleImgUpload = (v: CircleFile | null) => {
            if (v === null) {
                setValue("image", null);
                setProfileImage(null);
            } else {
                setProfileImage(v);
            }
        };

        return (
            <>
                <form>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2 flex flex-col sm:flex-row gap-6 items-center">
                            <div>
                                <UniCircleUpload
                                    onChange={handleImgUpload}
                                    size="md"
                                    value={(contactPhoto as { url: string })?.url}
                                />
                            </div>
                            <div className="w-full sm:flex-1 flex flex-col gap-4">
                                <Controller
                                    name="name.title"
                                    control={control}
                                    render={({ field, fieldState: { error } }) => (
                                        <UniTextInput
                                            label="Title"
                                            type="select"
                                            options={[
                                                { label: "Mr", value: "Mr" },
                                                { label: "Mrs", value: "Mrs" },
                                                { label: "Ms", value: "Ms" },
                                                { label: "Dr", value: "Dr" },
                                                { label: "Eng", value: "Eng" },
                                                { label: "Prof", value: "Prof" },
                                            ]}
                                            labelPlacement="outside"
                                            placeholder="Select title"
                                            isInvalid={!!error}
                                            errorMessage={error?.message}
                                            {...field}
                                        />
                                    )}
                                />
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <UniTextInput
                                        type="text"
                                        label="First Name"
                                        placeholder="Enter your first name"
                                        labelPlacement="outside"
                                        isRequired
                                        isInvalid={!!errors.name?.first}
                                        errorMessage={errors.name?.first?.message}
                                        {...register("name.first")}
                                    />
                                    <UniTextInput
                                        type="text"
                                        label="Second Name"
                                        placeholder="Enter your second name"
                                        labelPlacement="outside"
                                        isInvalid={!!errors.name?.second}
                                        errorMessage={errors.name?.second?.message}
                                        {...register("name.second")}
                                    />
                                    <UniTextInput
                                        type="text"
                                        label="Last Name"
                                        placeholder="Enter your last name"
                                        labelPlacement="outside"
                                        isRequired
                                        isInvalid={!!errors.name?.last}
                                        errorMessage={errors.name?.last?.message}
                                        {...register("name.last")}
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <UniTextInput
                                type="text"
                                label="Email"
                                placeholder="Enter your email"
                                labelPlacement="outside"
                                isRequired
                                isInvalid={!!errors.contacts?.email}
                                errorMessage={errors.contacts?.email?.message}
                                {...register("contacts.email")}
                            />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <UniTextInput
                                type="text"
                                label="Phone number"
                                placeholder="(+1)1234567890"
                                labelPlacement="outside"
                                // isRequired
                                isInvalid={!!errors.contacts?.phone}
                                errorMessage={errors.contacts?.phone?.message}
                                {...register("contacts.phone")}
                            />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <Controller
                                name="type"
                                control={control}
                                render={({ field, fieldState: { error } }) => (
                                    <UniTextInput
                                        label="Type"
                                        type="select"
                                        options={[
                                            { label: "Lead", value: "LEAD" },
                                            { label: "Prospect", value: "PROSPECT" },
                                            { label: "Client", value: "CLIENT" },
                                        ]}
                                        labelPlacement="outside"
                                        placeholder="Select Type"
                                        disallowEmptySelection
                                        isRequired
                                        isInvalid={!!error}
                                        errorMessage={error?.message}
                                        {...field}
                                    />
                                )}
                            />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <UniTextInput
                                label="Company"
                                type="text"
                                labelPlacement="outside"
                                placeholder="Enter your company"
                                isInvalid={!!errors.company}
                                errorMessage={errors.company?.message}
                                {...register("company")}
                            />
                        </div>
                        <div className="col-span-2 flex flex-col sm:flex-row gap-4">
                            <UniTextInput
                                type="text"
                                label="Line 1"
                                placeholder="Enter address line 1"
                                labelPlacement="outside"
                                isInvalid={!!errors.address?.line1}
                                errorMessage={errors.address?.line1?.message}
                                {...register("address.line1")}
                            />
                            <UniTextInput
                                type="text"
                                label="Line 2"
                                placeholder="Enter address line 2"
                                labelPlacement="outside"
                                isInvalid={!!errors.address?.line2}
                                errorMessage={errors.address?.line2?.message}
                                {...register("address.line2")}
                            />
                            <UniTextInput
                                type="text"
                                label="Zip Code"
                                placeholder="Enter zip code"
                                labelPlacement="outside"
                                isInvalid={!!errors.address?.zipCode}
                                errorMessage={errors.address?.zipCode?.message}
                                {...register("address.zipCode")}
                            />
                        </div>
                        <div className="col-span-2 flex flex-col sm:flex-row gap-4">
                            <UniTextInput
                                type="text"
                                label="Country"
                                placeholder="Enter country"
                                labelPlacement="outside"
                                disabled
                                isInvalid={!!errors.address?.country}
                                errorMessage={errors.address?.country?.message}
                                {...register("address.country")}
                            />
                            <Controller
                                name="address.state"
                                control={control}
                                render={({ field, fieldState: { error } }) => (
                                    <UniTextInput
                                        type="autocomplete"
                                        label="State"
                                        placeholder="Select state"
                                        options={states}
                                        labelPlacement="outside"
                                        isInvalid={!!error}
                                        errorMessage={error?.message}
                                        onChange={field.onChange}
                                        selectedKey={field.value}
                                    />
                                )}
                            />
                            <Controller
                                name="address.city"
                                control={control}
                                render={({ field, fieldState: { error } }) => (
                                    <UniTextInput
                                        type="autocomplete"
                                        label="City"
                                        placeholder="Select state first"
                                        options={cities}
                                        labelPlacement="outside"
                                        isDisabled={!watch("address.state")}
                                        isInvalid={!!error}
                                        errorMessage={error?.message}
                                        onChange={field.onChange}
                                        selectedKey={field.value}
                                    />
                                )}
                            />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <UniTextInput
                                type="text"
                                label="Position"
                                placeholder="Enter your position"
                                labelPlacement="outside"
                                isInvalid={!!errors.position}
                                errorMessage={errors.position?.message}
                                {...register("position")}
                            />
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <UniTextInput
                                type="text"
                                label="Industry"
                                placeholder="Enter industry"
                                labelPlacement="outside"
                                isInvalid={!!errors.industry}
                                errorMessage={errors.industry?.message}
                                {...register("industry")}
                            />
                        </div>
                        {tagOptions && (
                            <div className="col-span-2 sm:col-span-1">
                                <Controller
                                    name="tags"
                                    control={control}
                                    render={({ field, fieldState: { error } }) => (
                                        <UniTextInput
                                            label="Tags"
                                            placeholder="choose tags"
                                            type="select"
                                            options={tagOptions}
                                            multiple={true}
                                            labelPlacement="outside"
                                            isInvalid={!!error}
                                            errorMessage={error?.message}
                                            {...field}
                                        // value={field.value || []}
                                        />
                                    )}
                                />
                            </div>
                        )}
                        {statusesOptions && (
                            <div className="col-span-2 sm:col-span-1">
                                <Controller
                                    name="status"
                                    control={control}
                                    render={({ field, fieldState: { error } }) => (
                                        <UniTextInput
                                            label="Status"
                                            placeholder="choose status"
                                            type="select"
                                            options={statusesOptions}
                                            labelPlacement="outside"
                                            isInvalid={!!error}
                                            errorMessage={error?.message}
                                            {...field}
                                        />
                                    )}
                                />
                            </div>
                        )}
                        <div className="col-span-2">
                            <Controller
                                name="milestone"
                                control={control}
                                render={({ field, fieldState: { error } }) => (
                                    <UniTextInput
                                        label="Milestone"
                                        type="select"
                                        options={milestoneOptions}
                                        labelPlacement="outside"
                                        placeholder="Select milestone"
                                        isInvalid={!!error}
                                        errorMessage={error?.message}
                                        {...field}
                                    />
                                )}
                            />
                        </div>
                    </div>
                </form>
                {steps.length > 0 && (
                    <div className="mt-4">
                        <Button
                            color="primary"
                            radius="full"
                            className="flex h-[48px] w-[148px] ml-auto"
                            startContent={
                                <div className="border-2 rounded-sm w-6 h-6 flex place-items-center">
                                    <Plus />
                                </div>
                            }
                            onPress={() => {
                                const stepId = genID();
                                setSteps((prev) => [
                                    ...prev,
                                    {
                                        ...newStepInitialData,
                                        id: stepId,
                                        order: steps?.length + 1,
                                    },
                                ]);
                                milestoneRef.current?.handleStepClick({
                                    ...newStepInitialData,
                                    id: stepId,
                                    order: steps?.length + 1,
                                });
                            }}
                        >
                            Add Step
                        </Button>
                        <MilestoneUsage
                            steps={steps}
                            setSteps={setSteps}
                            ref={milestoneRef}
                        />
                    </div>
                )}
            </>
        );
    }
);
export default EditContactForm;