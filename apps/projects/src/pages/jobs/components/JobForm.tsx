import React, { useEffect, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/button";
import { Avatar } from "@heroui/react";
import { Plus } from "lucide-react";
import { JobSchema, type JobFormData } from "@/lib/schemas/job.schema";
import UniTextInput from "@rofodio/ui/uni-text-input"
import UniDateTimePicker from "@rofodio/ui/uni-data-input";
import CardContainer from "@rofodio/ui/card-container";
import { parseDate } from "@internationalized/date";
import UniUploadDoc, {
    UploadedFile,
    ExistingFile,
} from "@rofodio/ui/uni-upload-doc";
import MilestoneUsage, {
    MilestoneUsageRef,
} from "@/pages/ComponentTester/components/MilestoneUsage";
import { Step } from "@/types/milestone.type";
import useHandleSteps from "@/hooks/useHandleSteps";
import { genID } from "@/utils/general";
import { Project } from "@/types/project.type";
import Job from "@/types/job.type";
import { Icon } from "@/utils/iconUtils";
import { useKanbanTemplates } from "@/lib/actions/kanbanTemplate.actions";
import logger from "@/utils/logger";

interface JobFormProps {
    initialValues?: Pick<
        Job,
        | "milestone"
        | "title"
        | "startDate"
        | "estimatedEndDate"
        | "description"
        | "teamManager"
        | "teamMembers"
        | "tags"
        | "documents"
        | "media"
        | "budget"
        | "kanbanTemplateId"
    >;
    onSubmit: (data: JobFormData) => Promise<void>;
    isLoading?: boolean;
    teamMembersData?: any;
    milestonesData?: any;
    tagsData?: any;
    onCancel?: () => void;
    steps: Step[];
    setSteps: (steps: Step[] | ((prevSteps: Step[]) => Step[])) => void;
    setMilestoneLoading: (loading: boolean) => void;
    project: Project;
}

const newStepInitialData = {
    label: "add",
    style: {
        icon: "FaCheckDouble",
        bgColor: "#4A90E2",
        color: "#ffffff",
    },
    completed: false,
    image: undefined,
    order: 0,
};

function JobForm({
    initialValues,
    onSubmit,
    isLoading = false,
    teamMembersData,
    milestonesData,
    tagsData,
    onCancel,
    steps,
    setSteps,
    setMilestoneLoading,
    project,
}: JobFormProps) {
    const [tagOptions, setTagOptions] = useState<any[]>([]);
    const [teamMemberOptions, setTeamMembersOptions] = useState<any[]>([]);
    const [milestonesOptions, setMilestonesOptions] = useState<any[]>([]);
    const [tags, setTags] = useState<any[]>([]);
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
    const [kanbanTemplateOptions, setKanbanTemplateOptions] = useState<any[]>([]);
    const [existingFiles, setExistingFiles] = useState<ExistingFile[]>(
        initialValues?.documents?.map((doc: any) => ({
            name: doc.title,
            url: doc.url,
            type: doc.type,
            size: doc.size,
            id: doc.id,
        })) || []
    );
    const [uploadedImages, setUploadedImages] = useState<UploadedFile[]>([]);
    const [existingImages, setExistingImages] = useState<ExistingFile[]>(
        initialValues?.media?.map((media: any) => ({
            name: media.title || media.name || "",
            url: media.url,
            type: media.type || media.url?.split(".").pop() || "",
            size: media.size,
            id: media.id,
        })) || []
    );
    const milestoneRef = useRef<MilestoneUsageRef>(null);
    const { handleUpdateSteps, isUploading } = useHandleSteps();
    const { data: kanbanTemplatesData } = useKanbanTemplates({ limit: 100, page: 1 });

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

    // Update existingImages when media changes
    useEffect(() => {
        if (initialValues?.media) {
            const mappedFiles = initialValues.media.map((media: any) => {
                const mappedFile = {
                    name: media.title || media.name || "",
                    url: media.url,
                    type: media.type || media.url?.split(".").pop() || "",
                    size: media.size,
                    id: media.id,
                };

                return mappedFile;
            });

            setExistingImages(mappedFiles);
        }
    }, [initialValues?.media]);

    const {
        control,
        handleSubmit,
        watch,
        setValue,
        register,
        trigger,
        formState: { errors },
    } = useForm<JobFormData>({
        resolver: zodResolver(JobSchema),
        mode: "all",
        reValidateMode: "onChange",
        defaultValues: {
            // @ts-ignore
            milestone: initialValues?.milestone?._id || "",
            title: initialValues?.title || "",
            kanbanTemplateId: initialValues?.kanbanTemplateId || "",

            startDate: initialValues?.startDate || "",
            estimatedEndDate: initialValues?.estimatedEndDate || "",
            description: initialValues?.description || "",
            budget: initialValues?.budget?.toString() || "",
            teamManager:
                typeof initialValues?.teamManager === "object"
                    ? initialValues?.teamManager?._id
                    : initialValues?.teamManager || "",
            teamMembers:
                initialValues?.teamMembers?.map((ele: any) => ele._id || ele) || [],
            tags: initialValues?.tags?.map((ele: any) => ele._id || ele) || [],
        },
    });

    const selectedMilestone = watch("milestone");
    // console.log(watch("teamManager"));
    useEffect(() => {
        if (teamMembersData) {
            const teamMembersOptions = teamMembersData.map((member: any) => ({
                value: member?._id,
                label: `${member?.position} - ${member?.user?.name?.first} ${member?.user?.name?.last}`,
            }));
            setTeamMembersOptions(teamMembersOptions);
        }
    }, [teamMembersData]);

    useEffect(() => {
        if (milestonesData) {
            const milestones = milestonesData?.data;
            const milestonesOptions = milestones?.map((milestone: any) => ({
                value: milestone?._id,
                label: milestone?.name,
            }));
            setMilestonesOptions(milestonesOptions);
        }
    }, [milestonesData]);

    useEffect(() => {
        const milestones = milestonesData?.data || [];
        const milestone = milestones.find(
            (milestone: any) => milestone?._id === selectedMilestone
        );
        if (milestone) {
            setSteps(milestone.steps);
        } else {
            // setSteps([]);
        }
    }, [selectedMilestone]);

    useEffect(() => {
        if (tagsData) {
            const tags = tagsData?.data;
            const tagsOptions = tags?.map((ele: any) => ({
                value: ele?._id,
                label: ele?.name,
            }));
            setTagOptions(tagsOptions);
            setTags(tags);
        }
    }, [tagsData]);

    const handleFilesChange = (files: (UploadedFile | ExistingFile)[]) => {
        const newUploaded = files.filter((f): f is UploadedFile => "file" in f);
        const newExisting = files.filter((f): f is ExistingFile => !("file" in f));

        setUploadedFiles(newUploaded);
        setExistingFiles(newExisting);
    };

    const handleDeleteExisting = (file: ExistingFile) => {
        const newFiles = existingFiles.filter((f) => f.url !== file?.url);
        handleFilesChange([...newFiles, ...uploadedFiles]); // Use handleFilesChange to update both states
    };

    const handleImagesChange = (files: (UploadedFile | ExistingFile)[]) => {
        const newUploaded = files.filter((f): f is UploadedFile => "file" in f);
        const newExisting = files.filter((f): f is ExistingFile => !("file" in f));

        setUploadedImages(newUploaded);
        setExistingImages(newExisting);
    };

    const handleDeleteExistingImage = (file: ExistingFile) => {
        const newFiles = existingImages.filter((f) => f?.url !== file?.url);
        handleImagesChange([...newFiles, ...uploadedImages]); // Use handleImagesChange to update both states
    };

    const handleRemoveTeamMember = (memberId: string) => {
        const members = watch("teamMembers");
        setValue(
            "teamMembers",
            members.filter((id) => id !== memberId)
        );
    };

    const handleRemoveTag = (tagToRemove: string) => {
        const tags = watch("tags");
        setValue(
            "tags",
            tags?.filter((tag) => tag !== tagToRemove)
        );
    };

    const handleFormSubmit = async (data: JobFormData) => {
        // if (!milestoneRef.current) return;
        // const updatedSteps = await handleUpdateSteps(milestoneRef);
        let updatedSteps;
        if (milestoneRef.current && selectedMilestone)
            updatedSteps = await handleUpdateSteps(milestoneRef);

        const formData = {
            ...data,
            files: uploadedFiles.map((f) => f?.file),
            existingFiles: existingFiles,
            mediaFiles: uploadedImages.map((f) => f?.file),
            existingMedia: existingImages,
            steps: updatedSteps || [],
        };
        await onSubmit(formData);
    };

    useEffect(() => {
        if (isUploading) {
            setMilestoneLoading(true);
        } else {
            setMilestoneLoading(false);
        }
    }, [isUploading]);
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

    return (
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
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
                                // isRequired
                                isInvalid={!!errors.milestone}
                                errorMessage={errors.milestone?.message}
                                options={milestonesOptions}
                                value={
                                    typeof field.value === "string"
                                        ? field.value
                                        : field.value?._id
                                }
                                onChange={field.onChange}
                            />
                        )}
                    />
                </CardContainer>
            </div>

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
                            setSteps((prevSteps: Step[]) => [
                                ...prevSteps,
                                {
                                    ...newStepInitialData,
                                    id: stepID,
                                    order: prevSteps?.length + 1,
                                },
                            ]);
                            milestoneRef.current?.handleStepClick({
                                ...newStepInitialData,
                                id: stepID,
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

            {/* Basic Information */}
            <div>
                <p className="font-medium text-[#101010] dark:text-white text-[20px] mb-4">
                    Basic Information
                </p>
                <CardContainer>
                    <div className="grid grid-cols-1 gap-6">
                        {/* Job Title */}
                        <UniTextInput
                            type="text"
                            label="Job Title"
                            placeholder="Job Title"
                            labelPlacement="outside"
                            isRequired
                            isInvalid={!!errors.title}
                            errorMessage={errors.title?.message}
                            {...register("title")}
                        />

                        {/* Description */}
                        <UniTextInput
                            type="textarea"
                            label="Description"
                            placeholder="Job Description"
                            labelPlacement="outside"
                            minRows={6}
                            isRequired
                            isInvalid={!!errors.description}
                            errorMessage={errors.description?.message}
                            {...register("description")}
                        />

                        {/* Budget */}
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

                        {/* <UniTextInput
              type="number"
              label="Budget"
              placeholder="Budget"
              labelPlacement="outside"
              min={0}
              // isInvalid={!!errors.budget}
              // errorMessage={errors.budget?.message}
              // {...register("budget")}
              // @ts-ignore
              value={watch("budget")}
              onChange={(e) => {
                const value = e.target.value;
                setValue("budget", Number(value));
              }}
            /> */}

                        {/* Dates */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Controller
                                name="startDate"
                                control={control}
                                rules={{
                                    validate: (value) => {
                                        const date = new Date(value);
                                        const projectStart = new Date(project?.startDate);
                                        const projectEnd = new Date(project?.estimatedEndDate);

                                        if (date < projectStart) {
                                            return "Start date cannot be before project start date";
                                        }
                                        if (date > projectEnd) {
                                            return "Start date cannot be after project end date";
                                        }
                                        return true;
                                    },
                                }}
                                render={({ field, fieldState: { error } }) => (
                                    <UniDateTimePicker
                                        label="Start Date"
                                        mode="date"
                                        labelPlacement="outside"
                                        isRequired
                                        isInvalid={!!error}
                                        errorMessage={error?.message}
                                        value={field.value ? parseDate(field.value) : undefined}
                                        // onChange={(date) => field.onChange(date?.toString())}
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
                                        minValue={parseDate(project?.startDate?.split("T")[0])}
                                    // maxValue={parseDate(project?.estimatedEndDate?.split("T")[0])}
                                    />
                                )}

                            />
                            <Controller
                                name="estimatedEndDate"
                                control={control}
                                rules={{
                                    validate: (value) => {
                                        const endDate = new Date(value);
                                        const startDate = new Date(watch("startDate"));
                                        const projectEnd = new Date(project?.estimatedEndDate);

                                        if (endDate < startDate) {
                                            return "End date cannot be before start date";
                                        }
                                        if (endDate > projectEnd) {
                                            return "End date cannot be after project end date";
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
                                                : parseDate(project?.startDate?.split("T")[0])
                                        }
                                    // maxValue={parseDate(project?.estimatedEndDate?.split("T")[0])}
                                    />
                                )}
                            />
                        </div>
                    </div>
                </CardContainer>
            </div>

            {/* Project Documents */}
            <section className="mt-4">
                <p className="font-medium text-[#101010] dark:text-white text-[20px] mb-4">
                    Documents
                </p>
                <CardContainer>
                    <UniUploadDoc
                        title=""
                        description="Supports: PDF, DOC, DOCX, XLS, XLSX"
                        existingFiles={existingFiles}
                        onFilesChange={handleFilesChange}
                        onDeleteExisting={handleDeleteExisting}
                    />
                </CardContainer>
            </section>

            {/* Media */}
            <section className="mt-4">
                <p className="font-medium text-[#101010] dark:text-white text-[20px] mb-4">
                    Media
                </p>
                <CardContainer>
                    <UniUploadDoc
                        title=""
                        description="Supports: JPG, PNG, GIF"
                        fileType="images"
                        existingFiles={existingImages}
                        onFilesChange={handleImagesChange}
                        onDeleteExisting={handleDeleteExistingImage}
                    />
                </CardContainer>
            </section>

            {/* Team Assignment */}
            <div className="mt-6">
                <p className="font-medium text-[#101010] dark:text-white text-[20px] mb-4">
                    Team Assignment
                </p>
                <CardContainer>
                    <div className="grid grid-cols-1 gap-6">
                        {/* Project Manager */}
                        <Controller
                            name="teamManager"
                            control={control}
                            render={({ field }) => (
                                <UniTextInput
                                    type="select"
                                    label="Team Manager"
                                    placeholder="Team Manager"
                                    labelPlacement="outside"
                                    isRequired
                                    isInvalid={!!errors.teamManager}
                                    errorMessage={errors.teamManager?.message}
                                    options={teamMemberOptions.filter((member) => {
                                        const selectedMembers = watch("teamMembers");
                                        return !selectedMembers.some((m) => m === member?.value);
                                    })}
                                    value={field.value}
                                    onChange={field.onChange}
                                />
                            )}
                        />

                        {/* Team Members */}
                        <Controller
                            name="teamMembers"
                            control={control}
                            render={({ field, fieldState: { error } }) => (
                                <UniTextInput
                                    label="Team Members"
                                    labelPlacement="outside"
                                    type="select"
                                    options={teamMemberOptions.filter((member) => {
                                        const manager = watch("teamManager");
                                        return member.value !== manager;
                                    })}
                                    multiple={true}
                                    placeholder="Select team members"
                                    isInvalid={!!error}
                                    isRequired
                                    errorMessage={
                                        error?.message || errors.teamMembers?.[0]?.message
                                    }
                                    {...field}
                                    // @ts-ignore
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

                        {/* Team Members Display */}
                        <div className="flex flex-wrap gap-2 items-center">
                            {watch("teamMembers")?.map((memberId) => {
                                const member = teamMemberOptions.find(
                                    (m) => m?.value === memberId
                                );
                                const teamMember = teamMembersData?.find(
                                    (m: any) => m?._id === memberId
                                );
                                return (
                                    member &&
                                    teamMember && (
                                        <div
                                            key={memberId}
                                            className="inline-flex items-center bg-default-100 rounded-full pr-2"
                                        >
                                            <Avatar
                                                name={teamMember?.position?.slice(0, 1)}
                                                size="sm"
                                                className="w-6 h-6"
                                            />
                                            <span className="mx-2 text-sm">
                                                {teamMember?.user?.fullName}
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
                </CardContainer>
            </div>

            {/* Tags */}
            <div className="mt-6">
                <p className="font-medium text-[#101010] dark:text-white text-[20px] mb-4">
                    Tags
                </p>
                <CardContainer>
                    <div className="grid grid-cols-1">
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

                        <div className="mt-3">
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

export default JobForm;
