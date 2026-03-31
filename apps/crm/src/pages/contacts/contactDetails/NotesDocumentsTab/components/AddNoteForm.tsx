import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
} from "react";
import UniTextInput from "@rofodio/ui/uni-text-input"
import UniUploadDoc, {
  ExistingFile,
  UploadedFile,
} from "@rofodio/ui/uni-upload-doc";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { NoteInputs, NoteSchema } from "@/lib/schemas/notes.schema";
import Note from "@/types/note.type";

interface NoteFormProps {
  onSave?: (data: NoteInputs) => void;
  values?: Note;
}

const NoteForm = forwardRef<{ submitForm: () => void }, NoteFormProps>(
  ({ onSave, values }, ref) => {
    const [activeExistingFiles, setActiveExistingFiles] = useState<
      ExistingFile[]
    >([]);
    // console.log("activeExistingFiles", activeExistingFiles);
    const form = useForm<NoteInputs>({
      resolver: zodResolver(NoteSchema),
      mode: "all",
      reValidateMode: "onChange",
      defaultValues: {
        title: values?.title || "",
        description: values?.description || "",
      },
    });

    useImperativeHandle(ref, () => ({
      submitForm: () => {
        form.handleSubmit((data) => {
          if (onSave) {
            onSave(data);
          }
        })();
      },
    }));

    const handleFilesChange = (files: (UploadedFile | ExistingFile)[]) => {
      // console.log("Files changed:", files);
      form.setValue("document", files[0]);
    };

    const handleDeleteExisting = (file: UploadedFile | ExistingFile) => {
      setActiveExistingFiles((prev) =>
        prev.filter((f) => f?.name !== file?.name)
      );
    };

    useEffect(() => {
      if (values?.document) {
        setActiveExistingFiles([
          {
            url: values?.document?.url,
            name: values?.document?.title,
            type: values?.document?.type,
          },
        ]);
      }
    }, [values]);

    return (
      <div className="">
        <form>
          <div className="space-y-6">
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
              type="textarea"
              label="Description"
              placeholder="Enter Description"
              minRows={6}
              isRequired
              isInvalid={!!form.formState.errors.description}
              errorMessage={form.formState.errors.description?.message}
              {...form.register("description")}
            />
            <UniUploadDoc
              title=""
              fileType="documents"
              onFilesChange={handleFilesChange}
              existingFiles={activeExistingFiles}
              onDeleteExisting={handleDeleteExisting}
              maxFiles={1}
            />
          </div>
        </form>
      </div>
    );
  }
);

NoteForm.displayName = "NoteForm";

export default NoteForm;
