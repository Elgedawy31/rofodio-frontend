import { forwardRef, useImperativeHandle, useState } from "react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";

import UniTextInput from "@rofodio/ui/uni-text-input"
import { documentInputs, documentSchema } from "@/lib/schemas/documentSchema";
import UniUploadDoc, {
  ExistingFile,
  UploadedFile as DocFile,
} from "@rofodio/ui/uni-upload-doc";

import { FileMetadata } from "@/lib/actions/upload.actions";

type AddFileProps = {
  onSave?: (data: {
    // file: File | Media;
    file: File | FileMetadata;
    title: string;
  }) => void;
  file?: FileMetadata;
};

export interface AddFileFormRef {
  submitForm: () => void;
}

const AddFile = forwardRef<AddFileFormRef, AddFileProps>(
  ({ onSave, file }, ref) => {
    // const { id } = useParams();
    const [activeExistingFiles, setActiveExistingFiles] = useState(
      file
        ? [{ url: file.url, name: file.title, type: file?.type || "pdf" }]
        : []
    );
    const [files, setFiles] = useState<(DocFile | ExistingFile)[]>([]);

    // prepare for integration
    const {
      handleSubmit,
      register,
      formState: { errors },
    } = useForm<documentInputs>({
      resolver: zodResolver(documentSchema),
      defaultValues: { title: file?.title?.split("_")[0] || "" },
    });
    const onSubmit = (data: documentInputs) => {
      if (
        file &&
        activeExistingFiles.length > 0 &&
        (files.length === 0 || "url" in files[0])
      ) {
        onSave?.({
          file: file,
          title: data.title,
        });
      } else if (files.length > 0 && "file" in files[0]) {
        onSave?.({
          file: files[0].file,
          title: data.title || files[0].file.name.split(".")[0], // Use name or original filename without extension
        });
      } else {
        toast.error("please, select a file");
      }
    };
    const handleFilesChange = (files: (DocFile | ExistingFile)[]) => {
      setFiles(files);
    };

    const handleDeleteExisting = (file: ExistingFile) => {
      // Update the local state to remove the file
      setActiveExistingFiles((prev) => prev.filter((f) => f.url !== file.url));
      // Here you would typically make an API call to delete the file
    };
    // Expose the submit method to the parent component
    useImperativeHandle(ref, () => ({
      submitForm: () => {
        handleSubmit(onSubmit)();
      },
    }));
    return (
      <>
        <form>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <UniUploadDoc
                title=""
                fileType="documents"
                onFilesChange={handleFilesChange}
                maxFiles={1}
                //@ts-ignore
                existingFiles={activeExistingFiles}
                onDeleteExisting={handleDeleteExisting}
              />
            </div>
            <div className="col-span-2">
              <UniTextInput
                type="text"
                label="Title"
                placeholder="Title"
                labelPlacement="outside"
                isRequired
                isInvalid={!!errors.title}
                errorMessage={errors.title?.message}
                {...register("title")}
              />
            </div>
          </div>
        </form>
      </>
    );
  }
);

export default AddFile;
