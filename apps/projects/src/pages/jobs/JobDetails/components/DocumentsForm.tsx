import React, { forwardRef, useImperativeHandle } from "react";
import UniTextInput from "@rofodio/ui/uni-text-input"
import CardContainer from "@rofodio/ui/card-container";
import UniUploadDoc, {
  ExistingFile,
  UploadedFile,
} from "@rofodio/ui/uni-upload-doc";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@heroui/button";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";

const sequenceOptions = [
  { label: "design", value: "Design" },
  { label: "programming", value: "Programming" },
];

interface DocumentFormProps {
  onSave?: (data: any) => void;
  values?: any;
}
const categories = [
  { label: "PDF", value: "PDF" },
  { label: "Excel", value: "Excel" },
  { label: "Word", value: "Word" },
];

const DocumentForm = forwardRef<{ submitForm: () => void }, DocumentFormProps>(
  ({ onSave, values }, ref) => {
    const [activeExistingFiles, setActiveExistingFiles] = useState([
      {
        url: "https://images.unsplash.com/photo-1736751209135-b098a5099d40",
        name: "Project Photo 1.jpg",
        type: "jpg",
        uploadDate: "2024-01-15",
      },
      {
        url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c",
        name: "House Exterior.jpg",
        type: "jpg",
        uploadDate: "2024-01-14",
      },
      {
        url: "/sample.pdf",
        name: "Project Proposal.pdf",
        type: "pdf",
        uploadDate: "2024-01-13",
      },
    ]);

    const form = useForm<any>({
      mode: "all",
      reValidateMode: "onChange",
      defaultValues: {
        title: values?.title || "",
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

    const handleFilesChange = (files: (UploadedFile | ExistingFile)[]) => { };

    const handleDeleteExisting = (file: ExistingFile) => {
      setActiveExistingFiles((prev) => prev.filter((f) => f.url !== file.url));
    };

    return (
      <div className="">
        <form className="space-y-6 max-h-[60vh] p-1 overflow-y-scroll">
          <div className="space-y-10">
            <UniUploadDoc
              title=""
              fileType="documents"
              onFilesChange={handleFilesChange}
              existingFiles={activeExistingFiles.filter(
                (f) => f.type === "pdf"
              )}
              onDeleteExisting={handleDeleteExisting}
            />

            <UniTextInput
              labelPlacement="outside"
              type="text"
              label="Title"
              placeholder="Title"
              isRequired
              isInvalid={!!form.formState.errors.title}
              {...form.register("title")}
            />
            <Controller
              control={form.control}
              name="tags"
              render={({ field }) => (
                <UniTextInput
                  labelPlacement="outside"
                  type="select"
                  label="Type"
                  placeholder="Type"
                  isInvalid={!!form.formState.errors.tags}
                  // errorMessage={form.formState.errors.tags?.message}
                  options={categories}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
              )}
            />
          </div>
        </form>
      </div>
    );
  }
);

DocumentForm.displayName = "DocumentForm";

export default DocumentForm;
