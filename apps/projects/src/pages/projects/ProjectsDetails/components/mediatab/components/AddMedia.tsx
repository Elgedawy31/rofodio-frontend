import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import UniTextInput from "@rofodio/ui/uni-text-input"
import { mediaInputs, mediaSchema } from "@/lib/schemas/mediaSchema";
import UniUploadDoc, {
  UploadedFile,
  ExistingFile,
} from "@rofodio/ui/uni-upload-doc";
import toast from "react-hot-toast";
import Media from "@/types/media.type";

type AddMediaProps = {
  onSave?: (data: {
    file: File | Media;
    name: string;
    description: string;
    job: string;
  }) => void;
  jobsOptions: { label: string; value: string }[];
  media?: Media;
};

export interface AddMediaFormRef {
  submitForm: () => void;
  // isLoading: boolean;
}

const AddMedia = forwardRef<AddMediaFormRef, AddMediaProps>(
  ({ onSave, jobsOptions, media }, ref) => {
    const [files, setFiles] = useState<(UploadedFile | ExistingFile)[]>([]);
    const [activeExistingFiles, setActiveExistingFiles] = useState<
      ExistingFile[]
    >(
      media
        ? [
          {
            url: media.url,
            name: media.name,
            type: media?.type || "jpg",
          },
        ]
        : []
    );

    const handleFilesChange = (files: (UploadedFile | ExistingFile)[]) => {
      // @ts-ignore
      setFiles(files);
    };

    const handleDeleteExisting = (file: ExistingFile) => {
      // @ts-ignore
      setActiveExistingFiles((prev) => prev.filter((f) => f.url !== file.url));
    };

    const {
      handleSubmit,
      register,
      watch,
      setValue,
      control,
      formState: { errors },
    } = useForm<mediaInputs>({
      resolver: zodResolver(mediaSchema),
      defaultValues: {
        name: media?.name.split("_")[0] || "",
        description: media?.description || "",
        // job: "",
      },
    });

    const onSubmit = async (data: mediaInputs) => {
      if (
        media &&
        activeExistingFiles.length > 0 &&
        (files.length === 0 || "url" in files[0])
      ) {
        onSave?.({
          file: media,
          name: data.name,
          description: data?.description || "",
          job: data?.job || "",
        });
      } else if (files.length > 0 && "file" in files[0]) {
        onSave?.({
          file: files[0].file,
          name: data.name || files[0].file.name.split(".")[0], // Use name or original filename without extension
          description: data?.description || "",
          job: data?.job || "",
        });
      } else {
        toast.error("please, select a media");
      }
    };
    useEffect(() => {
      if (jobsOptions.length === 1) {
        setValue("job", jobsOptions[0].value);
      }
    }, [media, setValue, jobsOptions]);

    useImperativeHandle(ref, () => ({
      submitForm: () => {
        handleSubmit(onSubmit)();
      },
      // isLoading: isUploadingMedia || isUpdatingJob,
    }));

    return (
      <form>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <UniUploadDoc
              title=""
              fileType="images"
              maxFiles={1}
              onFilesChange={handleFilesChange}
              existingFiles={activeExistingFiles}
              onDeleteExisting={handleDeleteExisting}
            />
          </div>
          <div className="col-span-2">
            <UniTextInput
              type="text"
              label="Name"
              placeholder="Name"
              labelPlacement="outside"
              isRequired
              isInvalid={!!errors.name}
              errorMessage={errors.name?.message}
              {...register("name")}
              value={watch("name")}
            />
          </div>
          <div className="col-span-2">
            <UniTextInput
              type="textarea"
              label="Description"
              placeholder="Description"
              labelPlacement="outside"
              // isRequired
              isInvalid={!!errors.description}
              errorMessage={errors.description?.message}
              {...register("description")}
              value={watch("description")}
              minRows={3}
            />
          </div>
          <div className="col-span-2">
            <Controller
              name="job"
              control={control}
              render={({ field, fieldState: { error } }) => (
                <UniTextInput
                  label="Related Job"
                  type="select"
                  options={jobsOptions}
                  // multiple={true}
                  labelPlacement="outside"
                  placeholder="Select related job"
                  isInvalid={!!error}
                  errorMessage={error?.message}
                  {...field}
                  isDisabled={jobsOptions.length === 1}
                />
              )}
            />
          </div>
        </div>
      </form>
    );
  }
);

AddMedia.displayName = "AddMedia";

export default AddMedia;
