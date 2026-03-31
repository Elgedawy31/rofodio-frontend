import { forwardRef, useImperativeHandle } from "react";
import UniTextInput from "@rofodio/ui/uni-text-input"
import UniUploadDoc, {
  ExistingFile,
  UploadedFile,
} from "@rofodio/ui/uni-upload-doc";
import {
  WarrantyInputSchema,
  type WarrantyInput,
} from "@/lib/schemas/warranty.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { parseDate } from "@internationalized/date";
import { UseMutateAsyncFunction } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { showErrorToast } from "@rofodio/ui/show-error-toast";
import UniDateTimePicker from "@rofodio/ui/uni-data-input";
import { useProject } from "@/lib/actions/projects.actions";

// interface Values {
//   title: string;
//   job: string;
//   status: "active" | "expired" | "cancelled";
//   provider: string;
//   startDate: string;
//   endDate: string;
//   noteTitle: string;
//   noteDescription: string;
//   documents?: string[] | undefined;
//   note: string;
// }
interface WarrentyFormProps {
  onSave?: (data: WarrantyInput) => void;
  // values?: WarrentyFormData;
  values?: WarrantyInput;
  sequenceOptions: { label: string; value: string }[];
  uploadDocument: UseMutateAsyncFunction<any, AxiosError, globalThis.FormData>;
  projectId?: string;
  forEdit?: boolean;
  noteId?: string;
  setCreateNoteLoading?: (loading: boolean) => void;
}

// interface FormData extends Omit<WarrentyFormData, "notes"> {
//   noteTitle: string;
//   noteDescription: string;
// }

const WarrentyForm = forwardRef<{ submitForm: () => void }, WarrentyFormProps>(
  (
    {
      onSave,
      values,
      sequenceOptions,
      uploadDocument,
      projectId,
      forEdit = false,
    },
    ref
  ) => {
    // Split document handling into uploaded and existing files
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
    const [existingFiles, setExistingFiles] = useState<ExistingFile[]>(
      values?.documents?.map((doc: any) => ({
        name: doc.title,
        url: doc.url,
        type: doc.type,
        size: doc.size,
        id: doc._id,
      })) || []
    );

    const { data: project } = useProject(projectId || "");

    const form = useForm<WarrantyInput>({
      resolver: zodResolver(WarrantyInputSchema),
      mode: "all",
      reValidateMode: "onChange",
      defaultValues: {
        title: values?.title || "",
        job: values?.job || "",
        provider: values?.provider || "",
        startDate: values?.startDate || "",
        endDate: values?.endDate || "",
        // noteTitle: values?.notes?.title || "",
        // noteDescription: values?.notes?.description || "",
        note: values?.note || "",
        status: values?.status,
      },
    });

    useImperativeHandle(ref, () => ({
      submitForm: async () => {
        form.handleSubmit(async (data) => {
          if (onSave && projectId) {
            try {
              // Create or update note based on forEdit
              // const noteResponse =
              //   forEdit && values?.notes?._id
              //     ? await updateNote({
              //         title: data.noteTitle,
              //         description: data.noteDescription,
              //         project: projectId,
              //       })
              //     : await createNote({
              //         title: data.noteTitle,
              //         description: data.noteDescription,
              //         job: projectId,
              //       });

              // Handle document uploads for new files
              let newDocuments = [];
              if (uploadedFiles.length > 0) {
                const formData = new globalThis.FormData();
                uploadedFiles.forEach((file) => {
                  formData.append("document", file.file);
                });
                const response = await uploadDocument(formData);
                if (response?.data?.files) {
                  newDocuments = response.data.files;
                }
              }

              // Transform existing files to match API format
              const remainingDocuments = existingFiles.map((doc) => ({
                title: doc.name,
                type: doc.type,
                url: doc.url,
                // @ts-ignore
                size: doc.size,
                // @ts-ignore
                _id: doc.id,
              }));

              // Call onSave with warranty data including note ID and all documents
              // const { noteTitle, noteDescription, ...warrantyData } = data;
              const WarrantyInput: WarrantyInput = {
                ...data,
                documents: [...remainingDocuments, ...newDocuments],
                // notes: [noteResponse?._id],
              };
              onSave(WarrantyInput);
            } catch (error) {
              showErrorToast(error);
            }
          }
        })();
      },
    }));

    const handleFilesChange = (files: (UploadedFile | ExistingFile)[]) => {
      const newUploaded = files.filter((f): f is UploadedFile => "file" in f);
      const newExisting = files.filter(
        (f): f is ExistingFile => !("file" in f)
      );
      setUploadedFiles(newUploaded);
      setExistingFiles(newExisting);
    };

    const handleDeleteExisting = (file: ExistingFile) => {
      setExistingFiles((prev) => prev.filter((f) => f.url !== file.url));
    };
    return (
      <div className="">
        <form>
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
              labelPlacement="outside"
              type="text"
              label="Provider"
              placeholder="Provider"
              isRequired
              isInvalid={!!form.formState.errors.provider}
              errorMessage={form.formState.errors.provider?.message}
              {...form.register("provider")}
            />
            <UniTextInput
              labelPlacement="outside"
              type="select"
              label="Related Job"
              placeholder="Related Job"
              isRequired
              isInvalid={!!form.formState.errors.job}
              errorMessage={form.formState.errors.job?.message}
              options={sequenceOptions}
              {...form.register("job")}
              value={form.watch("job")}
            />
            <UniTextInput
              labelPlacement="outside"
              type="select"
              label="Status"
              placeholder="status"
              isRequired
              isInvalid={!!form.formState.errors.status}
              errorMessage={form.formState.errors.status?.message}
              options={[
                {
                  label: "Active",
                  value: "active",
                },
                {
                  label: "Expired",
                  value: "expired",
                },
                {
                  label: "Cancelled",
                  value: "cancelled",
                },
              ]}
              {...form.register("status")}
              value={form.watch("status")}
            />
            {project?.data && (
              <div className="space-y-6 sm:space-y-0 sm:flex gap-6">
                <Controller
                  name="startDate"
                  control={form.control}
                  rules={{
                    validate: (value) => {
                      const date = new Date(value);
                      const projectStart = new Date(project.data.startDate);
                      const projectEnd = new Date(
                        project.data.estimatedEndDate
                      );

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
                          form.watch("endDate")
                        ).getTime();

                        if (endDate < startDate) {
                          form.setValue("endDate", "", {
                            shouldDirty: true,
                            shouldTouch: true,
                            shouldValidate: true,
                          });
                        }

                        field.onChange(date?.toString());
                      }}
                      minValue={parseDate(project.data.startDate.split("T")[0])}
                      maxValue={parseDate(
                        project.data.estimatedEndDate.split("T")[0]
                      )}
                    />
                  )}
                />
                <Controller
                  name="endDate"
                  control={form.control}
                  rules={{
                    validate: (value) => {
                      const endDate = new Date(value);
                      const startDate = new Date(form.watch("startDate"));
                      const projectEnd = new Date(
                        project.data.estimatedEndDate
                      );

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
                      isDisabled={!form.watch("startDate")}
                      isInvalid={!!error}
                      errorMessage={error?.message}
                      value={field.value ? parseDate(field.value) : undefined}
                      onChange={(date) => field.onChange(date?.toString())}
                      minValue={
                        form.watch("startDate")
                          ? parseDate(form.watch("startDate").split("T")[0])
                          : parseDate(project.data.startDate.split("T")[0])
                      }
                      maxValue={parseDate(
                        project.data.estimatedEndDate.split("T")[0]
                      )}
                    />
                  )}
                />
              </div>
            )}
            <UniTextInput
              labelPlacement="outside"
              type="textarea"
              label="Note"
              placeholder="Enter note"
              isRequired
              {...form.register("note")}
              minRows={4}
            />
            <UniUploadDoc
              title=""
              fileType="documents"
              onFilesChange={handleFilesChange}
              existingFiles={existingFiles}
              onDeleteExisting={handleDeleteExisting}
            />
          </div>
        </form>
      </div>
    );
  }
);

WarrentyForm.displayName = "WarrentyForm";

export default WarrentyForm;