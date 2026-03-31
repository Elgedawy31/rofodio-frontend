import UniModal from "@/components/modals/UniModal";
import { Input } from "@heroui/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface NewFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: FormValues) => void;
}

// Zod schema for folder name
const schema = z.object({
  folderName: z
    .string()
    .min(1, "Folder name is required")
    .max(50, "Folder name must be at most 50 characters"),
});

type FormValues = z.infer<typeof schema>;

function NewFolderModal({ isOpen, onClose, onSave }: NewFolderModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      folderName: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    onSave(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <UniModal
        isOpen={isOpen}
        onClose={onClose}
        title="New Folder"
        onSave={handleSubmit(onSubmit)}
        saveButtonText="Create"
        cancelButtonText="Cancel"
        isLoading={false}
      >
        <div className="flex flex-col gap-2">
          <Input
            variant="bordered"
            label="Folder Name"
            labelPlacement="outside"
            placeholder="UI/UX"
            type="text"
            {...register("folderName")}
            isInvalid={!!errors.folderName}
            errorMessage={errors.folderName?.message}
          />
        </div>
      </UniModal>
    </form>
  );
}

export default NewFolderModal;
