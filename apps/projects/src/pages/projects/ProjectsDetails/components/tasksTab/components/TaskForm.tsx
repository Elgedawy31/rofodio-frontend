import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { taskInputs, taskSchema } from "@/lib/schemas/taskSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Avatar } from "@heroui/react";
import UniTextInput, {
    type Option,
} from "@rofodio/ui/uni-text-input"
import { useParams } from "react-router-dom";
import { useJob } from "@/lib/actions/jobs.actions";
import UniDateTimePicker from "@rofodio/ui/uni-data-input";
import { parseDate } from "@internationalized/date";
import Job from "@/types/job.type";
import UniTxtEditor from "@rofodio/ui/uni-txt-editor";
import { useKanban } from "@/lib/actions/kanban.actions";

interface TaskFormProps {
    initialData?: taskInputs;
    onSubmit: (data: taskInputs) => void;
    mode?: "add" | "edit";
    isSubmitting?: boolean;
}

interface TeamMemperOption extends Option {
    name: string;
    id: string;
}
{
}

export interface TaskFormRef {
    submitForm: () => void;
    reset: () => void;
}

interface JobResponse {
    data: Job;
}

const initialInputs: taskInputs = {
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    priority: "low",
    teamMembers: [],
    status: "pending",
    kanbanColumn: "",
};

const TaskForm = forwardRef<TaskFormRef, TaskFormProps>(
    (
        {
            initialData = initialInputs,
            onSubmit,
            mode = "add",
            isSubmitting = false,
        },
        ref
    ) => {
        const { id, jobId } = useParams<{ id: string; jobId: string }>();
        const { data: jobResponse } = useJob(jobId || "");
        const job = jobResponse as JobResponse | undefined;

        const { data: kanbanData, isPending } = useKanban({
            owner: id || "",
            fields: "columns",
        });
        const columOptions =
            kanbanData?.data[0]?.columns.map((column) => ({
                label: column.title,
                value: column._id,
            })) || [];

        const [teamMemberOptions, setTeamMembersOptions] = useState<
            TeamMemperOption[]
        >([]);

        // Format team members for mention suggestions
        const mentionSuggestions = teamMemberOptions.map((member) => ({
            id: member.id,
            name: member.name,
            avatar: undefined,
        }));

        const [mentionContent, setMentionContent] = useState(
            "<p>Try mentioning someone by typing @ followed by their name.</p>"
        );
        const {
            handleSubmit,
            register,
            reset,
            watch,
            control,
            setValue,
            formState: { errors },
        } = useForm<taskInputs>({
            resolver: zodResolver(taskSchema),
            defaultValues: initialData,
            mode: "all",
            reValidateMode: "onChange",
        });

        const handleFormSubmit = (data: taskInputs) => {
            onSubmit(data);
        };

        const handleRemoveTeamMember = (memberIdToRemove: string) => {
            const teamMembers = watch("teamMembers");
            setValue(
                "teamMembers",
                teamMembers.filter((id) => id !== memberIdToRemove)
            );
        };

        useImperativeHandle(ref, () => ({
            submitForm: () => {
                handleSubmit(handleFormSubmit)();
            },
            reset: () => {
                reset(initialInputs);
            },
        }));

        useEffect(() => {
            if (job?.data?.teamMembers) {
                const teamMembersOptions = job.data.teamMembers.map((member) => ({
                    value: member._id,
                    label: `${member.user.name.first} ${member.user.name.last}`,
                    id: member._id,
                    name: `${member.user.name.first} ${member.user.name.last}`,
                }));
                setTeamMembersOptions(teamMembersOptions);
            }
        }, [job]);

        const teamMembers = watch("teamMembers") || [];
        // Ensure teamMembers is always an array
        const teamMembersArray = Array.isArray(teamMembers) ? teamMembers : [];
        return (
            <form>
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2">
                        <UniTextInput
                            type="text"
                            label="Title"
                            placeholder={`${mode === "edit" ? "Edit" : "New"} Task Title`}
                            labelPlacement="outside"
                            isRequired
                            isInvalid={!!errors.title}
                            errorMessage={errors.title?.message}
                            {...register("title")}
                            value={watch("title")}
                            isDisabled={isSubmitting}
                        />
                    </div>
                    <div className="col-span-2">
                        {/* <UniTextInput
              type="text"
              label="Description"
              placeholder="Description"
              labelPlacement="outside"
              isRequired
              isInvalid={!!errors.description}
              errorMessage={errors.description?.message}
              {...register("description")}
              value={watch("description")}
              isDisabled={isSubmitting}
            /> */}
                        <Controller
                            name="description"
                            control={control}
                            render={({ field }) => (
                                <UniTxtEditor
                                    {...field}
                                    content={field.value}
                                    label="Description"
                                    helperText="Type @ to mention a team member"
                                    mentionSuggestions={mentionSuggestions}
                                    isRequired
                                    isInvalid={!!errors.description}
                                    errorMessage={errors.description?.message}
                                    portalContainer={null}
                                />
                            )}
                        />
                    </div>
                    {job?.data && (
                        <>
                            <div className="col-span-1">
                                <Controller
                                    name="startDate"
                                    control={control}
                                    rules={{
                                        validate: (value) => {
                                            const date = new Date(value);
                                            const jobStart = new Date(job.data.startDate);
                                            const jobEnd = new Date(job.data.estimatedEndDate);

                                            if (date < jobStart) {
                                                return "Start date cannot be before job start date";
                                            }
                                            if (date > jobEnd) {
                                                return "Start date cannot be after job end date";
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

                                                const endDate = new Date(watch("endDate")).getTime();

                                                if (endDate < startDate) {
                                                    setValue("endDate", "", {
                                                        shouldDirty: true,
                                                        shouldTouch: true,
                                                        shouldValidate: true,
                                                    });
                                                }

                                                field.onChange(date?.toString());
                                            }}
                                            minValue={parseDate(job.data.startDate.split("T")[0])}
                                            maxValue={parseDate(
                                                job.data.estimatedEndDate.split("T")[0]
                                            )}
                                        />
                                    )}
                                />
                            </div>
                            <div className="col-span-1">
                                <Controller
                                    name="endDate"
                                    control={control}
                                    rules={{
                                        validate: (value) => {
                                            const endDate = new Date(value);
                                            const startDate = new Date(watch("startDate"));
                                            const jobEnd = new Date(job.data.estimatedEndDate);

                                            if (endDate < startDate) {
                                                return "End date cannot be before start date";
                                            }
                                            if (endDate > jobEnd) {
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
                                                    : parseDate(job.data.startDate.split("T")[0])
                                            }
                                            maxValue={parseDate(
                                                job.data.estimatedEndDate.split("T")[0]
                                            )}
                                        />
                                    )}
                                />
                            </div>
                        </>
                    )}

                    <div className="col-span-1">
                        <Controller
                            name="status"
                            control={control}
                            render={({ field }) => (
                                <UniTextInput
                                    type="select"
                                    label="Status"
                                    placeholder="Status"
                                    labelPlacement="outside"
                                    isRequired
                                    isInvalid={!!errors.status}
                                    errorMessage={errors.status?.message}
                                    disallowEmptySelection
                                    options={[
                                        { value: "pending", label: "Pending" },
                                        { value: "inProgress", label: "In progress" },
                                        { value: "completed", label: "Completed" },
                                        { value: "onHold", label: "On Hold" },
                                        { value: "cancelled", label: "Cancelled" },
                                    ]}
                                    value={field.value}
                                    onChange={field.onChange}
                                    isDisabled={isSubmitting}
                                />
                            )}
                        />
                    </div>
                    <div className="col-span-1">
                        <Controller
                            name="priority"
                            control={control}
                            render={({ field }) => (
                                <UniTextInput
                                    type="select"
                                    label="Priority"
                                    placeholder="Priority"
                                    labelPlacement="outside"
                                    isRequired
                                    isInvalid={!!errors.priority}
                                    errorMessage={errors.priority?.message}
                                    disallowEmptySelection
                                    options={[
                                        { value: "low", label: "Low" },
                                        { value: "medium", label: "Medium" },
                                        { value: "high", label: "High" },
                                    ]}
                                    value={field.value}
                                    onChange={field.onChange}
                                    isDisabled={isSubmitting}
                                />
                            )}
                        />
                    </div>
                    <div className="col-span-2">
                        <Controller
                            name="teamMembers"
                            control={control}
                            render={({ field, fieldState: { error } }) => (
                                <UniTextInput
                                    label="Team Members"
                                    type="select"
                                    options={teamMemberOptions}
                                    multiple={true}
                                    labelPlacement="outside"
                                    placeholder="Select team members"
                                    isInvalid={!!error}
                                    isRequired
                                    errorMessage={
                                        error?.message || errors.teamMembers?.[0]?.message
                                    }
                                    {...field}
                                    onChange={(e) => {
                                        const value = e.target.value;
                                        if (typeof value === "string") {
                                            const mems = value.split(",");
                                            setValue("teamMembers", mems);
                                        } else {
                                            setValue("teamMembers", value);
                                        }
                                    }}
                                    isDisabled={isSubmitting}
                                />
                            )}
                        />
                    </div>
                    <div className="col-span-2">
                        <div className="flex flex-wrap gap-2 items-center">
                            {teamMembersArray.map((memberId) => {
                                const member = teamMemberOptions.find(
                                    (m) => m.value === memberId
                                );
                                const contact = job?.data?.teamMembers?.find(
                                    (c) => c._id === memberId
                                );

                                return (
                                    member &&
                                    contact && (
                                        <div
                                            key={memberId}
                                            className="inline-flex items-center bg-default-100 rounded-full pr-2"
                                        >
                                            <Avatar
                                                name={contact.user.name.first.slice(0, 1)}
                                                size="sm"
                                                className="w-6 h-6"
                                            />
                                            <span className="mx-2 text-sm">
                                                {contact.user.fullName}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveTeamMember(memberId)}
                                                className="hover:opacity-80 focus:outline-none text-lg leading-none"
                                                disabled={isSubmitting}
                                            >
                                                ×
                                            </button>
                                        </div>
                                    )
                                );
                            })}
                        </div>
                    </div>
                    <div className="col-span-2">
                        <Controller
                            name="kanbanColumn"
                            control={control}
                            render={({ field, fieldState: { error } }) => (
                                <UniTextInput
                                    type="select"
                                    label="Kanban column"
                                    placeholder="Select Kanban olumn"
                                    labelPlacement="outside"
                                    disallowEmptySelection
                                    isRequired
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                    options={columOptions}
                                    value={field.value}
                                    onChange={field.onChange}
                                    isDisabled={isSubmitting}
                                />
                            )}
                        />
                    </div>
                </div>
            </form>
        );
    }
);

TaskForm.displayName = "TaskForm";

export default TaskForm;
