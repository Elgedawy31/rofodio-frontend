import UniModal from "@/components/modals/UniModal";
import UniUploadDoc from "@rofodio/ui/uni-upload-doc";
import { Select, SelectItem, Input } from "@heroui/react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface FileObject {
  name: string;
  type: string;
  uploadDate?: string;
  preview?: string;
  url?: string;
}

interface UploadFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: FormValues) => void;
  existingFiles: FileObject[];
  setExistingFiles: React.Dispatch<React.SetStateAction<FileObject[]>>;
}

const locationOptions = [
  { key: "drive", label: "Drive" },
  { key: "thisPc", label: "This PC" },
  { key: "desktop", label: "Desktop" },
];

const schema = z.object({
  files: z
    .array(
      z.object({
        name: z.string(),
        type: z.string(),
        uploadDate: z.string().optional(),
        preview: z.string().optional(),
        url: z.string().optional(),
      })
    )
    .min(1, "You must upload at least one file."),
  location: z.string().min(1, "Please select a location."),
});

type FormValues = z.infer<typeof schema>;

function UploadFolderModal({
  isOpen,
  onClose,
  onSave,
  existingFiles,
  setExistingFiles,
}: UploadFolderModalProps) {
  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      files: existingFiles,
      location: "",
    },
  });

  const handleFilesChange = (newFiles: FileObject[]) => {
    setValue("files", newFiles, { shouldValidate: true });
  };

  const watchedFiles = watch("files");

  const onSubmit = (data: FormValues) => {
    onSave(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <UniModal
        isOpen={isOpen}
        onClose={onClose}
        title="Upload Folder"
        onSave={handleSubmit(onSubmit)}
        saveButtonText="Upload"
        cancelButtonText="Cancel"
        isLoading={false}
      >
        <UniUploadDoc
          title=""
          fileType="all"
          onFilesChange={handleFilesChange}
          maxFiles={1}
          description="Support for single or bulk upload. Strictly prohibit from uploading company data or other banned files"
          showFileList={true}
          existingFiles={[]}
          onDeleteExisting={(file) => {
            const updatedFiles = watchedFiles.filter(
              (f) => f.url !== file.url
            );
            setExistingFiles(updatedFiles);
            setValue("files", updatedFiles, { shouldValidate: true });
          }}
        />
        {errors.files && (
          <p className="text-red-500 text-sm">{errors.files.message}</p>
        )}

        <div className="flex w-full flex-wrap md:flex-nowrap gap-4 pt-4">
          <Controller
            control={control}
            name="location"
            render={({ field }) => (
              <Select
                {...field}
                selectedKeys={field.value ? [field.value] : []}
                onSelectionChange={(keys) => {
                  const key = Array.from(keys)[0] as string;
                  field.onChange(key);
                }}
                label="Select Location"
                labelPlacement="outside"
                variant="bordered"
                className="max-w-full"
                isInvalid={!!errors.location}
                errorMessage={errors.location?.message}
              >
                {locationOptions.map((loc) => (
                  <SelectItem key={loc.key}>{loc.label}</SelectItem>
                ))}
              </Select>
            )}
          />
        </div>
      </UniModal>
    </form>
  );
}

export default UploadFolderModal;
