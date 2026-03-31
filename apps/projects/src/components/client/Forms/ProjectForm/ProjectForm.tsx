import React, { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { parseDate } from "@internationalized/date";
import { Button } from "@heroui/button";
import { Avatar } from "@heroui/react";
import { Plus } from "lucide-react";

import { projectInputs, projectSchema } from "@/lib/schemas/projectSchema";
import { Step } from "@/types/milestone.type";
import { sc } from "@rofodio/types/productivity-constants";

type StateKey = keyof typeof sc;

import UniUploadDoc, {
    UploadedFile,
    ExistingFile,
} from "@rofodio/ui/uni-upload-doc";
import UniTextInput from "@rofodio/ui/uni-text-input"
import CardContainer from "@rofodio/ui/card-container";
import MilestoneUsage, {
    MilestoneUsageRef,
} from "@/pages/ComponentTester/components/MilestoneUsage";
import useHandleSteps from "@/hooks/useHandleSteps";
import UniDateTimePicker from "@rofodio/ui/uni-data-input";
import { genID } from "@/utils/general";
import { Icon } from "@/utils/iconUtils";
import { useLocations } from "@/lib/actions/locations.actions";
import { useKanbanTemplates } from "@/lib/actions/kanbanTemplate.actions";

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

const typeOptions = [
    { label: "Commercial", value: "commercial" },
    { label: "Residential", value: "residential" },
    { label: "Industrial", value: "industrial" },
    { label: "Institutional", value: "institutional" },
    { label: "Infrastructure", value: "infrastructure" },
];

interface ProjectFormProps {
    initialValues?: any;
    onSubmit: (data: projectInputs) => Promise<void>;
    isLoading?: boolean;
    teamMembersData?: any;
    milestonesData?: any;
    tagsData?: any;
    // locationsData?: any;
    contactOptions: Array<{ label: string; value: string }> | [];
    onCancel?: () => void;
    steps: Step[];
    setSteps: any;
    setMilestoneLoading?: any;
}

export default function ProjectForm({
    initialValues,
    onSubmit,
    isLoading = false,
    teamMembersData,
    milestonesData,
    tagsData,
    // locationsData,
    contactOptions,
    steps,
    setSteps,
    onCancel,
    setMilestoneLoading,
}: ProjectFormProps) {
    const milestoneRef = useRef<MilestoneUsageRef>(null);
    const [tagOptions, setTagOptions] = useState<any[]>([]);
    const [teamMemberOptions, setTeamMembersOptions] = useState<any[]>([]);
    const [milestonesOptions, setMilestonesOptions] = useState<any[]>([]);
    const [locationOptions, setLocationOptions] = useState<any[]>([]);
    const [kanbanTemplateOptions, setKanbanTemplateOptions] = useState<any[]>([]);
    const [tags, setTags] = useState<any[]>([]);
    const [cities, setCities] = useState<Array<{ label: string; value: string }>>(
        []
    );
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
    const [existingFiles, setExistingFiles] = useState<ExistingFile[]>(
        initialValues?.documents?.map((doc: any) => ({
            name: doc.title,
            url: doc.url,
            type: doc.type,
            size: doc.size,
            id: doc.id,
        })) || []
    );

    const { handleUpdateSteps, isUploading } = useHandleSteps();
    // Update existingFiles when documents change
    useEffect(() => {
        if (initialValues?.documents) {
            const mappedFiles = initialValues.documents.map((doc: any) => ({
                name: doc.title,
                url: doc.url,
                type: doc.type,
                size: doc.size,
                id: doc.id,
            }));
            setExistingFiles(mappedFiles);
        }
    }, [initialValues?.documents]);

    const states = Object.keys(sc).map((state) => ({
        label: state,
        value: state,
    }));
    const {
        control,
        handleSubmit,
        watch,
        setValue,
        register,
        formState: { errors },
    } = useForm<projectInputs>({
        resolver: zodResolver(projectSchema),
        mode: "all",
        reValidateMode: "onChange",
        defaultValues: {
            milestone:
                initialValues?.milestone?._id || initialValues?.milestone || "",
            kanbanTemplateId: initialValues?.kanbanTemplateId || "",
            contact: initialValues?.contact?._id || initialValues?.contact || "",
            location: initialValues?.location?._id || initialValues?.location || "",
            name: initialValues?.name || "",
            type: initialValues?.type || "commercial",
            address: {
                line1: initialValues?.address?.line1 || "",
                line2: initialValues?.address?.line2 || "",
                country: "USA",
                state: initialValues?.address?.state || "",
                city: initialValues?.address?.city || "",
                zipCode: initialValues?.address?.zipCode || "",
            },
            totalArea: initialValues?.totalArea?.toString() || "",
            budget: initialValues?.budget?.toString() || "",
            startDate: initialValues?.startDate || "",
            estimatedEndDate: initialValues?.estimatedEndDate || "",
            description: initialValues?.description || "",
            projectManager: initialValues?.projectManager?.user?._id || "",
            teamMembers:
                initialValues?.teamMembers?.map((ele: any) => ele?.user?._id || ele) ||
                [],
            tags: initialValues?.tags?.map((ele: any) => ele._id || ele) || [],
        },
    });

    const selectedMilestone = watch("milestone");
    const selectedContact = watch("contact");
    const startDate = watch("startDate");
    const selectedState = watch("address.state");
    const { data: locationsData } = useLocations({ limit: 100, page: 1, owner: selectedContact, enabled: !!selectedContact });
    const { data: kanbanTemplatesData } = useKanbanTemplates({ limit: 100, page: 1 });

    // Clear estimatedEndDate when startDate changes
    // useEffect(() => {
    //     setValue("estimatedEndDate", "");
    // }, [startDate, setValue]);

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

    useEffect(() => {
        if (teamMembersData) {
            const teamMembersOptions = teamMembersData.data.map((member: any) => ({
                value: member?._id,
                // label: `${member?.role} - ${member?.name?.first} ${member?.name?.last}`,
                label: `${member?.name?.first} ${member?.name?.last}`,
            }));
            setTeamMembersOptions(teamMembersOptions);
        }
    }, [teamMembersData]);

    useEffect(() => {
        if (milestonesData) {
            const milestones = milestonesData.data;
            const milestonesOptions = milestones.map((milestone: any) => ({
                value: milestone._id,
                label: milestone.name,
            }));
            setMilestonesOptions(milestonesOptions);
        }
    }, [milestonesData]);

    useEffect(() => {
        if (tagsData) {
            const tags = tagsData.data;
            const tagsOptions = tags.map((ele: any) => ({
                value: ele._id,
                label: ele.name,
            }));
            setTagOptions(tagsOptions);
            setTags(tags);
        }
    }, [tagsData]);

    useEffect(() => {
        if (!selectedContact) {
            setValue("location", "")
        }
    }, [selectedContact]);
    useEffect(() => {
        if (locationsData) {
            const locations = locationsData.data;
            const locationOpts = locations.map((location: any) => ({
                value: location._id,
                label: location.name,
            }));
            setLocationOptions(locationOpts);
        }
    }, [locationsData]);

    useEffect(() => {
        if (kanbanTemplatesData) {
            const templates = kanbanTemplatesData.data;
            const templateOpts = templates.map((template: any) => ({
                value: template._id,
                label: template.title,
            }));
            setKanbanTemplateOptions(templateOpts);
        }
    }, [kanbanTemplatesData]);

    useEffect(() => {
        const milestones = milestonesData?.data || [];
        const milestone = milestones.find(
            (milestone: any) => milestone._id === selectedMilestone
        );
        if (milestone) {
            setSteps(milestone.steps);
        } else {
            setSteps([]);
        }
    }, [selectedMilestone]);

    const handleFilesChange = (files: (UploadedFile | ExistingFile)[]) => {
        const newUploaded = files.filter((f): f is UploadedFile => "file" in f);
        const newExisting = files.filter((f): f is ExistingFile => !("file" in f));
        setUploadedFiles(newUploaded);
        setExistingFiles(newExisting);
    };

    const handleDeleteExisting = (file: ExistingFile) => {
        const newFiles = existingFiles.filter((f) => f.url !== file?.url);
        handleFilesChange(newFiles); // Use handleFilesChange to update both states
    };

    const handleRemoveTeamMember = (memberIdToRemove: string) => {
        const members = watch("teamMembers");
        setValue(
            "teamMembers",
            members.filter((id) => id !== memberIdToRemove)
        );
    };

    const handleRemoveTag = (tagToRemove: string) => {
        const tags = watch("tags");
        setValue(
            "tags",
            tags?.filter((tag) => tag !== tagToRemove)
        );
    };

    const handleFormSubmit = async (data: projectInputs) => {
        let updatedSteps;
        if (milestoneRef.current && selectedMilestone)
            updatedSteps = await handleUpdateSteps(milestoneRef);

        const formData = {
            ...data,
            files: uploadedFiles.map((f) => f.file),
            steps: updatedSteps,
            existingFiles: existingFiles,
        };

        await onSubmit(formData);
    };
    useEffect(() => {
        setMilestoneLoading(isUploading);
    }, [isUploading]);
    return (
        <form onSubmit={handleSubmit(handleFormSubmit)}>
            {/* Select Milestone */}
            <div>
                <p className="font-medium text-[#101010] dark:text-white text-[20px] mb-4">
                    Select Milestone
                </p>
                <CardContainer className="mb-4">
                    <Controller
                        name="milestone"
                        control={control}
                        render={({ field }) => (
                            <UniTextInput
                                type="select"
                                placeholder="Select Milestone"
                                isInvalid={!!errors.milestone}
                                errorMessage={errors.milestone?.message}
                                options={milestonesOptions}
                                value={field.value}
                                onChange={field.onChange}
                            />
                        )}
                    />
                </CardContainer>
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
                                const stepID = genID();
                                const stepOrder = steps.length + 1;
                                setSteps((prev: Step[]) => [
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
                        <MilestoneUsage
                            steps={steps}
                            setSteps={setSteps}
                            ref={milestoneRef}
                        />
                    </div>
                )}
            </div>

            {/* Select Kanban Template */}
            <div>
                <p className="font-medium text-[#101010] dark:text-white text-[20px] mb-4">
                    Select Kanban Template (Optional)
                </p>
                <CardContainer className="mb-4">
                    <Controller
                        name="kanbanTemplateId"
                        control={control}
                        render={({ field }) => (
                            <UniTextInput
                                type="select"
                                placeholder="Select Kanban Template"
                                isInvalid={!!errors.kanbanTemplateId}
                                errorMessage={errors.kanbanTemplateId?.message}
                                options={kanbanTemplateOptions}
                                value={field.value}
                                onChange={field.onChange}
                            />
                        )}
                    />
                </CardContainer>
            </div>

            {/* Select Location */}
            <div>
                <p className="font-medium text-[#101010] dark:text-white text-[20px] mb-4">
                    Select Location
                </p>
                <CardContainer className="mb-4 grid grid-cols-2 gap-6 items-start">
                    <Controller
                        name="contact"
                        control={control}
                        render={({ field, fieldState: { error } }) => (
                            <UniTextInput
                                type="select"
                                placeholder="Select Contact"
                                isRequired
                                isInvalid={!!errors.contact}
                                errorMessage={errors.contact?.message}
                                options={contactOptions}
                                value={field.value}
                                onChange={field.onChange}
                            />
                        )}
                    />
                    <Controller
                        name="location"
                        control={control}
                        render={({ field }) => (
                            <UniTextInput
                                type="select"
                                placeholder="Select Location"
                                isRequired
                                isInvalid={!!errors.location}
                                errorMessage={errors.location?.message}
                                options={locationOptions}
                                value={field.value}
                                onChange={field.onChange}
                                isDisabled={!selectedContact}
                            />
                        )}
                    />
                </CardContainer>
            </div>

            {/* Basic Information */}
            <div>
                <p className="font-medium text-[#101010] dark:text-white text-[20px] mb-4">
                    Basic Information
                </p>
                <CardContainer>
                    <div className="grid grid-cols-2 gap-6">
                        {/* Project Title */}
                        <div className="col-span-2">
                            <UniTextInput
                                type="text"
                                label="Project Title"
                                placeholder="Project Title"
                                labelPlacement="outside"
                                isRequired
                                isInvalid={!!errors.name}
                                errorMessage={errors.name?.message}
                                {...register("name")}
                            />
                        </div>

                        {/* Project Type */}
                        <div className="col-span-2">
                            <Controller
                                name="type"
                                control={control}
                                render={({ field }) => (
                                    <UniTextInput
                                        type="select"
                                        label="Project Type"
                                        placeholder="Select Type"
                                        labelPlacement="outside"
                                        isRequired
                                        isInvalid={!!errors.type}
                                        errorMessage={errors.type?.message}
                                        options={typeOptions}
                                        value={field.value}
                                        onChange={field.onChange}
                                    />
                                )}
                            />
                        </div>

                        {/* Address Fields */}
                        <div className="col-span-2">
                            <p className="text-sm font-medium mb-2">Address</p>
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-6">
                                    <UniTextInput
                                        labelPlacement="outside"
                                        type="text"
                                        label="Address Line 1"
                                        placeholder="Address Line 1"
                                        isRequired
                                        isInvalid={!!errors.address?.line1}
                                        errorMessage={errors.address?.line1?.message}
                                        {...register("address.line1")}
                                    />
                                    <UniTextInput
                                        labelPlacement="outside"
                                        type="text"
                                        label="Address Line 2"
                                        placeholder="Address Line 2 (Optional)"
                                        isInvalid={!!errors.address?.line2}
                                        errorMessage={errors.address?.line2?.message}
                                        {...register("address.line2")}
                                    />
                                    <UniTextInput
                                        labelPlacement="outside"
                                        type="text"
                                        label="country"
                                        required
                                        disabled
                                        placeholder="country"
                                        value="USA"
                                        isRequired
                                        isInvalid={!!errors.address?.country}
                                        errorMessage={errors.address?.country?.message}
                                        {...register("address.country")}
                                    />
                                    <UniTextInput
                                        labelPlacement="outside"
                                        type="text"
                                        label="Zip Code"
                                        placeholder="Zip Code"
                                        isRequired
                                        isInvalid={!!errors.address?.zipCode}
                                        errorMessage={errors.address?.zipCode?.message}
                                        {...register("address.zipCode")}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div className="col-span-1">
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
                                                    isRequired
                                                    isInvalid={!!error}
                                                    errorMessage={error?.message}
                                                    onChange={field.onChange}
                                                    selectedKey={field.value}
                                                />
                                            )}
                                        />
                                    </div>
                                    <div className="col-span-1">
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
                                                    isRequired
                                                    isInvalid={!!error}
                                                    errorMessage={error?.message}
                                                    onChange={field.onChange}
                                                    selectedKey={field.value}
                                                />
                                            )}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Total Area */}
                        <div className="col-span-2">
                            {/* <UniTextInput
                type="text"
                label="Total Area"
                placeholder="Total Area"
                labelPlacement="outside"
                isRequired
                isInvalid={!!errors.totalArea}
                errorMessage={errors.totalArea?.message}
                // {...register("totalArea")}
                value={watch("totalArea")}
                onChange={(e) => {
                  const value = e.target.value;
                  const numberRegex = /^[1-9]\d*$/;

                  if (numberRegex.test(value) || value.trim() === "") {
                    setValue("totalArea", value);
                    trigger("totalArea");
                  }
                }}
              /> */}
                            <Controller
                                name="totalArea"
                                control={control}
                                render={({ field }) => (
                                    <UniTextInput
                                        type="text"
                                        label="Total Area"
                                        placeholder="Total Area"
                                        labelPlacement="outside"
                                        isRequired
                                        isInvalid={!!errors.totalArea}
                                        errorMessage={errors.totalArea?.message}
                                        value={field.value}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            const numberRegex = /^[0-9]\d*$/;
                                            if (numberRegex.test(value) || value.trim() === "") {
                                                field.onChange(value);
                                            }
                                        }}
                                    />
                                )}
                            />
                        </div>

                        {/* Budget */}
                        <div className="col-span-2">
                            <Controller
                                name="budget"
                                control={control}
                                render={({ field }) => (
                                    <UniTextInput
                                        type="text"
                                        label="Budget"
                                        placeholder="Budget"
                                        labelPlacement="outside"
                                        isRequired
                                        isInvalid={!!errors.budget}
                                        errorMessage={errors.budget?.message}
                                        value={field.value}
                                        onChange={(e) => {
                                            const value = e.target.value;
                                            const numberRegex = /^[0-9]\d*$/;
                                            if (numberRegex.test(value) || value.trim() === "") {
                                                field.onChange(value);
                                            }
                                        }}
                                    />
                                )}
                            />
                        </div>

                        {/* Start Date */}
                        <div className="col-span-1">
                            <Controller
                                name="startDate"
                                control={control}
                                render={({ field, fieldState: { error } }) => (
                                    <UniDateTimePicker
                                        label="Start Date"
                                        mode="date"
                                        labelPlacement="outside"
                                        isRequired
                                        isInvalid={!!error}
                                        errorMessage={error?.message}
                                        value={field.value ? parseDate(field.value) : undefined}
                                        onChange={(date) => {
                                            const startDate = new Date(
                                                date?.toString() || ""
                                            ).getTime();

                                            const endDate = new Date(
                                                watch("estimatedEndDate")
                                            ).getTime();

                                            if (endDate < startDate) {
                                                setValue("estimatedEndDate", "", {
                                                    shouldDirty: true,
                                                    shouldTouch: true,
                                                    shouldValidate: true,
                                                });
                                            }

                                            field.onChange(date?.toString());
                                        }}
                                    />
                                )}
                            />
                        </div>

                        {/* End Date */}
                        <div className="col-span-1">
                            <Controller
                                name="estimatedEndDate"
                                control={control}
                                rules={{
                                    validate: (value) => {
                                        // console.log("rules", value);
                                        const endDate = new Date(value);
                                        const startDate = new Date(watch("startDate"));

                                        if (endDate < startDate) {
                                            return "End date cannot be before start date";
                                        }
                                        return true;
                                    },
                                }}
                                render={({ field, fieldState: { error } }) => (
                                    <UniDateTimePicker
                                        label="End Date"
                                        mode="date"
                                        labelPlacement="outside"
                                        isRequired
                                        isDisabled={!watch("startDate")}
                                        isInvalid={!!error}
                                        errorMessage={error?.message}
                                        value={field.value ? parseDate(field.value) : undefined}
                                        onChange={(date) => field.onChange(date?.toString())}
                                        minValue={
                                            watch("startDate")
                                                ? parseDate(watch("startDate").split("T")[0])
                                                : undefined
                                        }
                                    />
                                )}
                            />
                        </div>

                        {/* Description */}
                        <div className="col-span-2">
                            <UniTextInput
                                type="textarea"
                                label="Description"
                                placeholder="Project Description"
                                labelPlacement="outside"
                                minRows={6}
                                isRequired
                                isInvalid={!!errors.description}
                                errorMessage={errors.description?.message}
                                {...register("description")}
                            />
                        </div>
                    </div>
                </CardContainer>
            </div>

            {/* Project Documents */}
            <section className="mt-4">
                <div className="">
                    <UniUploadDoc
                        title=""
                        description="Supports: PDF, DOC, DOCX, XLS, XLSX"
                        existingFiles={existingFiles}
                        onFilesChange={handleFilesChange}
                        onDeleteExisting={handleDeleteExisting}
                    />
                </div>
            </section>

            {/* Team Assignment */}
            <div className="mt-6">
                <p className="font-medium text-[#101010] dark:text-white text-[20px] mb-4">
                    Team Assignment
                </p>
                <CardContainer>
                    <div className="grid grid-cols-2 gap-6">
                        {/* Project Manager */}
                        <div className="col-span-2">
                            <Controller
                                name="projectManager"
                                control={control}
                                render={({ field }) => (
                                    <UniTextInput
                                        type="select"
                                        label="Project Manager"
                                        placeholder="Project Manager"
                                        labelPlacement="outside"
                                        isRequired
                                        isInvalid={!!errors.projectManager}
                                        errorMessage={errors.projectManager?.message}
                                        options={teamMemberOptions.filter((member) => {
                                            const selectedMembers = watch("teamMembers");
                                            return !selectedMembers.some((m) => m === member.value);
                                        })}
                                        value={field.value}
                                        onChange={field.onChange}
                                    />
                                )}
                            />
                        </div>

                        {/* Team Members */}
                        <div className="col-span-2">
                            <Controller
                                name="teamMembers"
                                control={control}
                                render={({ field, fieldState: { error } }) => (
                                    <UniTextInput
                                        label="Team Members"
                                        labelPlacement="outside"
                                        type="select"
                                        options={teamMemberOptions.filter((member) => {
                                            const manager = watch("projectManager");
                                            return member.value !== manager;
                                        })}
                                        multiple={true}
                                        placeholder="Select team members"
                                        isRequired
                                        isInvalid={!!error}
                                        errorMessage={
                                            error?.message || errors.teamMembers?.[0]?.message
                                        }
                                        {...field}
                                        value={Array.isArray(field.value) ? field.value : []}
                                        onChange={(e) => {
                                            const value =
                                                typeof e.target.value === "string"
                                                    ? e.target.value.split(",")
                                                    : e.target.value;
                                            field.onChange(Array.isArray(value) ? value : [value]);
                                        }}
                                    />
                                )}
                            />
                        </div>

                        {/* Team Members Display */}
                        <div className="col-span-2">
                            <div className="flex flex-wrap gap-2 items-center">
                                {watch("teamMembers")?.map((memberId) => {
                                    const member = teamMemberOptions.find(
                                        (m) => m.value === memberId
                                    );
                                    const teamMember = teamMembersData?.data.find(
                                        (m: any) => m._id === memberId
                                    );
                                    return (
                                        member &&
                                        teamMember && (
                                            <div
                                                key={memberId}
                                                className="inline-flex items-center bg-default-100 rounded-full pr-2"
                                            >
                                                <Avatar
                                                    // name={teamMember.position.slice(0, 1)}
                                                    size="sm"
                                                    className="w-6 h-6"
                                                />
                                                <span className="mx-2 text-sm">
                                                    {teamMember.fullName}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveTeamMember(memberId)}
                                                    className="hover:opacity-80 focus:outline-none text-lg leading-none"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        )
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </CardContainer>
            </div>

            {/* Tags */}
            <div className="mt-6">
                <p className="font-medium text-[#101010] dark:text-white text-[20px] mb-4">
                    Tags
                </p>
                <CardContainer>
                    <div className="grid grid-cols-2">
                        <div className="col-span-2">
                            <Controller
                                name="tags"
                                control={control}
                                render={({ field, fieldState: { error } }) => (
                                    <UniTextInput
                                        placeholder="choose tags"
                                        type="select"
                                        options={tagOptions}
                                        multiple={true}
                                        isInvalid={!!error}
                                        errorMessage={error?.message || errors.tags?.[0]?.message}
                                        {...field}
                                        value={Array.isArray(field.value) ? field.value : []}
                                        onChange={(e) => {
                                            const value =
                                                typeof e.target.value === "string"
                                                    ? e.target.value.split(",")
                                                    : e.target.value;
                                            field.onChange(Array.isArray(value) ? value : [value]);
                                        }}
                                    />
                                )}
                            />
                        </div>

                        <div className="col-span-2 mt-3">
                            <div className="flex flex-wrap gap-2">
                                {watch("tags")?.map((tagId) => {
                                    const tag = tags.find((t) => t._id === tagId);
                                    return (
                                        tag && (
                                            <div
                                                key={tag.name}
                                                className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-sm"
                                                style={{
                                                    backgroundColor: tag.bgColor,
                                                    color: tag.color,
                                                }}
                                            >
                                                {tag.icon && <Icon name={tag.icon} />}
                                                {tag.name}
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveTag(tag._id)}
                                                    className="ml-1 hover:opacity-80 focus:outline-none"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        )
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </CardContainer>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 mt-8">
                <Button
                    variant="bordered"
                    radius="full"
                    onPress={onCancel}
                    className="h-[48px] w-[156px] bg-[#F6F8FC] text-[#101010]"
                >
                    Cancel
                </Button>
                <Button
                    color="primary"
                    type="submit"
                    radius="full"
                    className="h-[48px] w-[156px]"
                    isLoading={isLoading}
                >
                    {isLoading ? "Saving..." : "Save"}
                </Button>
            </div>
        </form>
    );
}
