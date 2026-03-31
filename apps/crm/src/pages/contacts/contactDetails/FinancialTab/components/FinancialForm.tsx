import { parseDate } from "@internationalized/date";
import UniTextInput from "@rofodio/ui/uni-text-input"
import NoDataMsg from "@rofodio/ui/no-data";
import CardContainer from "@rofodio/ui/card-container";
import LoadingSpinner from "@rofodio/ui/loading-spinner";
import UniUploadDoc, {
    ExistingFile,
    UploadedFile,
} from "@rofodio/ui/uni-upload-doc";
import { useGetJobs } from "@/lib/actions/jobs.actions";
import { useProjects } from "@/lib/actions/projects.actions";
import { useUploadDocument } from "@/lib/actions/upload.actions";
import {
    FinancialSchema,
    type FinancialFormData,
} from "@/lib/schemas/financial.shcema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/button";
import { Banknote, CreditCard } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useParams } from "react-router-dom";
import UniDateTimePicker from "@rofodio/ui/uni-data-input";
import toast from "react-hot-toast";
import { showErrorToast } from "@rofodio/ui/show-error-toast";

const payeeOptions = [
    { label: "cash", value: "cash" },
    { label: "check", value: "check" },
    { label: "bank transfer", value: "bank_transfer" },
    { label: "credit card", value: "credit_card" },
    { label: "other", value: "other" },
];

function FinancialForm({
    onSave,
    values,
    isLoading,
}: {
    onSave: (data: FinancialFormData) => void;
    values?: FinancialFormData;
    isLoading: boolean;
}) {
    const { id } = useParams();
    const [selectedType, setSelectedType] = useState<"received" | "payment">(
        values?.recordType || "received"
    );
    const [files, setFiles] = useState([]);
    const [activeExistingFiles, setActiveExistingFiles] = useState([]);

    const form = useForm<FinancialFormData>({
        resolver: zodResolver(FinancialSchema),
        mode: "all", // Validate on change and blur
        reValidateMode: "onChange", // Re-validate on every change after first validation
        defaultValues: {
            recordType: values?.recordType || "received",
            title: values?.title || "",
            description: values?.description || "",
            amount: values?.amount || "",
            job: values?.job || "",
            project: values?.project || "",
            payee: values?.payee || "",
            method: values?.method || "",
            dueDate: values?.dueDate || "",
            commitmentDate: values?.commitmentDate || "",
            referenceNumber: values?.referenceNumber || "",
        },
    });

    const { uploadDocument, isPending: isPendingUpload } = useUploadDocument();

    const { data: projects, isPending: isLoadingProjects } = useProjects({
        page: 1,
        limit: 100,
        contact: id,
    });
    // const filteredProjects = projects?.data?.filter(
    //   (project) => project.location.owner === id
    // );
    // console.log("filteredProjects", filteredProjects);
    const selectedProject = form.watch("project");

    const { data: jobs } = useGetJobs({
        page: 1,
        limit: 100,
        project: selectedProject,
        enabled: !!selectedProject,
    });

    const jobsOptions = jobs?.data.map((job) => ({
        value: job?._id,
        label: job?.title,
    }));
    // const filteredProjects = projects?.data?.filter(project => project.location.)
    const projectsOptions = projects?.data?.map((project) => ({
        value: project?._id,
        label: project?.name,
    }));

    useEffect(() => {
        if (selectedProject) {
            form.setValue("job", ""); // Reset job field
        }
    }, [selectedProject, form]);
    useEffect(() => {
        if (id) {
            form.setValue("contact", id);
        }
    }, [id]);
    const handleFilesChange = (files: (UploadedFile | ExistingFile)[]) => {
        // @ts-ignore
        setFiles(files);
    };

    const handleDeleteExisting = (file: ExistingFile) => {
        // console.log("Delete existing file:", file);
        // Update the local state to remove the file
        // @ts-ignore
        setActiveExistingFiles((prev) => prev.filter((f) => f.url !== file.url));
        // Here you would typically make an API call to delete the file
    };
    const handleSubmit = async (data: FinancialFormData) => {
        if (data.recordType === "received") {
            const selectedJob = jobs?.data.find((job) => job._id === data.job);
            const project = projects?.data.find(
                (project) => project?._id === selectedProject
            );
            // console.log(project);
            if (
                selectedJob?.accounting &&
                selectedJob?.accounting?.remaining < Number(data?.amount)
            ) {
                showErrorToast(
                    `amount should be less than or equal ${selectedJob?.accounting?.remaining}`
                );
                return;
            } else if (
                selectedJob &&
                Number(selectedJob?.budget) < Number(data?.amount)
            ) {
                showErrorToast(
                    `amount should be less than or equal ${selectedJob?.budget}`
                );
                return;
            } else if (
                project?.accounting &&
                project?.accounting?.remaining < Number(data?.amount)
            ) {
                showErrorToast(
                    `amount should be less than or equal ${project?.accounting?.remaining}`
                );
                return;
            } else if (project && Number(project?.budget) < Number(data?.amount)) {
                showErrorToast(`amount should be less than or equal ${project?.budget}`);
                return;
            }
        }
        try {
            if ((files ?? []).length > 0) {
                const formData = new FormData();
                // @ts-ignore
                formData.append("document", files[0]?.file);

                const fileResponse = await uploadDocument(formData);
                // console.log(fileResponse);
                // await form.setValue("attachment", fileResponse.data.files);
                const dataTosubmit = { ...data, attachment: fileResponse?.data };
                // console.log(dataTosubmit, "dataTosubmit");
                // @ts-ignore
                onSave?.(dataTosubmit);
            } else {
                onSave?.(data);
            }
        } catch (error) {
            console.log(error);
        }
    };
    const handleError = (errors: any) => {
        console.error("Form Errors:", errors);
    };
    const handleTypeSelect = (recordType: "received" | "payment") => {
        setSelectedType(recordType);
        form.setValue("recordType", recordType);
    };

    if (isLoadingProjects) return <LoadingSpinner notScreenSize={true} />;
    if (!isLoadingProjects && !projects?.data?.length)
        return (
            <NoDataMsg
                title="Can't access form"
                message="Contact must have at least one project and one job"
            />
        );

    return (
        <div>
            <form
                onSubmit={form.handleSubmit(handleSubmit, handleError)}
                className="space-y-6"
            >
                {/* select type */}
                <div className="space-y-2">
                    <div className="text-lg font-semibold">Record Type</div>
                    <CardContainer>
                        <h3>Create a new spending or commitment record</h3>
                        <div className="grid grid-cols-2 gap-4 mt-2">
                            {/* Received Card */}
                            <button
                                type="button"
                                onClick={() => handleTypeSelect("received")}
                                className={`relative p-6 rounded-lg border-2 transition-all duration-200 ${selectedType === "received"
                                    ? "border-green-500 bg-green-50"
                                    : "border-gray-200 hover:border-gray-300"
                                    }`}
                            >
                                <div className="flex flex-col items-center space-y-2">
                                    <div
                                        className={`p-3 rounded-full ${selectedType === "received"
                                            ? "bg-green-100"
                                            : "bg-gray-100"
                                            }`}
                                    >
                                        <Banknote
                                            className={`w-6 h-6 ${selectedType === "received"
                                                ? "text-green-600"
                                                : "text-gray-600"
                                                }`}
                                        />
                                    </div>
                                    <span className="font-medium">Received</span>
                                    <span className="text-sm text-gray-500">Collected Money</span>
                                </div>
                                {selectedType === "received" && (
                                    <div className="absolute top-2 right-2 w-3 h-3 bg-green-500 rounded-full" />
                                )}
                            </button>

                            {/* Payment Card */}
                            <button
                                type="button"
                                onClick={() => handleTypeSelect("payment")}
                                className={`relative p-6 rounded-lg border-2 transition-all duration-200 ${selectedType === "payment"
                                    ? "border-red-500 bg-red-50"
                                    : "border-gray-200 hover:border-gray-300"
                                    }`}
                            >
                                <div className="flex flex-col items-center space-y-2">
                                    <div
                                        className={`p-3 rounded-full ${selectedType === "payment" ? "bg-red-100" : "bg-gray-100"
                                            }`}
                                    >
                                        <CreditCard
                                            className={`w-6 h-6 ${selectedType === "payment"
                                                ? "text-red-600"
                                                : "text-gray-600"
                                                }`}
                                        />
                                    </div>
                                    <span className="font-medium">Payment</span>
                                    <span className="text-sm text-gray-500">
                                        Immediate Payment
                                    </span>
                                </div>
                                {selectedType === "payment" && (
                                    <div className="absolute top-2 right-2 w-3 h-3 bg-red-500 rounded-full" />
                                )}
                            </button>
                        </div>
                    </CardContainer>
                </div>

                {/* basic information */}
                <div className="space-y-2">
                    <div className="text-lg font-semibold">Basic Information</div>
                    <CardContainer>
                        <div className="space-y-10">
                            <UniTextInput
                                labelPlacement="outside"
                                type="text"
                                label="Title"
                                placeholder="Title"
                                isRequired
                                isInvalid={!!form.formState.errors.title}
                                errorMessage={form.formState.errors.title?.message}
                                {...form.register("title")}
                            />
                            <UniTextInput
                                name="amount"
                                labelPlacement="outside"
                                type="number"
                                label="Amount"
                                placeholder="Amount"
                                isRequired
                                isInvalid={!!form.formState.errors.amount}
                                errorMessage={form.formState.errors.amount?.message}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    const numberRegex = /^[1-9]\d*$/;
                                    if (numberRegex.test(value) || value.trim() === "") {
                                        form.setValue("amount", value);
                                    }
                                }}
                                value={form.watch("amount") || ""}
                            />
                            <div>
                                {projectsOptions?.length ? (
                                    <Controller
                                        name="project"
                                        control={form.control}
                                        render={({ field, fieldState: { error } }) => (
                                            <UniTextInput
                                                label="Related Project"
                                                placeholder="Related Project"
                                                type="select"
                                                options={projectsOptions}
                                                labelPlacement="outside"
                                                isInvalid={!!error}
                                                errorMessage={error?.message}
                                                {...field}
                                            // value={field.value || []}
                                            />
                                        )}
                                    />
                                ) : null}
                                {selectedProject && jobs?.data?.length == 0 ? (
                                    <p className="text-tiny text-danger pl-2 pt-1">
                                        This project has no related jobs
                                    </p>
                                ) : null}
                            </div>

                            {jobsOptions && jobsOptions?.length > 0 ? (
                                <Controller
                                    name="job"
                                    control={form.control}
                                    render={({ field, fieldState: { error } }) => (
                                        <UniTextInput
                                            label="Related Job"
                                            placeholder="Related Job"
                                            type="select"
                                            options={jobsOptions}
                                            isDisabled={!form.watch("project")}
                                            labelPlacement="outside"
                                            isInvalid={!!error}
                                            errorMessage={error?.message}
                                            {...field}
                                        />
                                    )}
                                />
                            ) : null}
                        </div>
                    </CardContainer>
                </div>
                {/* payment details  */}
                <div className="space-y-2">
                    <div className="text-lg font-semibold">Payment Details</div>
                    <CardContainer>
                        <div className="space-y-10">
                            <UniTextInput
                                labelPlacement="outside"
                                type="text"
                                label="Payee"
                                placeholder="Enter Payee Name"
                                isRequired
                                isInvalid={!!form.formState.errors.payee}
                                errorMessage={form.formState.errors.payee?.message}
                                {...form.register("payee")}
                            />
                            <Controller
                                name="method"
                                control={form.control}
                                render={({ field, fieldState: { error } }) => (
                                    <UniTextInput
                                        label="Payment Method"
                                        placeholder="Payment Method"
                                        type="select"
                                        options={payeeOptions}
                                        labelPlacement="outside"
                                        isInvalid={!!error}
                                        errorMessage={error?.message}
                                        {...field}
                                    />
                                )}
                            />
                            <div className="grid sm:grid-cols-2 gap-4">
                                <Controller
                                    name="commitmentDate"
                                    control={form.control}
                                    render={({ field }) => (
                                        <UniDateTimePicker
                                            label="Commitment Date"
                                            mode="date"
                                            labelPlacement="outside"
                                            isRequired
                                            errorMessage={
                                                form.formState.errors.commitmentDate?.message
                                            }
                                            value={field.value ? parseDate(field.value) : undefined}
                                            onChange={(date) => field.onChange(date?.toString())}
                                        />
                                    )}
                                />
                                <Controller
                                    name="dueDate"
                                    control={form.control}
                                    render={({ field }) => (
                                        <UniDateTimePicker
                                            label="Due Date"
                                            mode="date"
                                            labelPlacement="outside"
                                            isRequired
                                            errorMessage={form.formState.errors.dueDate?.message}
                                            value={field.value ? parseDate(field.value) : undefined}
                                            onChange={(date) => field.onChange(date?.toString())}
                                        />
                                    )}
                                />
                            </div>
                        </div>
                    </CardContainer>
                </div>
                {/* Additional Information  */}
                <div className="space-y-2">
                    <div className="text-lg font-semibold">Additional Information</div>
                    <CardContainer>
                        <div className="space-y-10">
                            <UniTextInput
                                labelPlacement="outside"
                                type="textarea"
                                label="Description"
                                placeholder="Enter Description"
                                minRows={8}
                                isRequired
                                isInvalid={!!form.formState.errors.description}
                                errorMessage={form.formState.errors.description?.message}
                                {...form.register("description")}
                            />
                            <UniTextInput
                                labelPlacement="outside"
                                type="number"
                                label="Reference Number"
                                placeholder="Reference Number"
                                isRequired
                                isInvalid={!!form.formState.errors.referenceNumber}
                                errorMessage={form.formState.errors.referenceNumber?.message}
                                {...form.register("referenceNumber")}
                            />
                            <UniUploadDoc
                                title="Document"
                                fileType="documents"
                                onFilesChange={handleFilesChange}
                                existingFiles={activeExistingFiles}
                                onDeleteExisting={handleDeleteExisting}
                                maxFiles={1}
                            />
                        </div>
                    </CardContainer>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3 mt-8">
                    <Button
                        color="primary"
                        type="submit"
                        isLoading={isLoading || isPendingUpload}
                        isDisabled={
                            selectedProject && jobs?.data?.length == 0 ? true : false
                        }
                    >
                        Save
                    </Button>
                </div>
            </form>
        </div>
    );
}

export default FinancialForm;