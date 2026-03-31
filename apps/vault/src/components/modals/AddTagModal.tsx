import UniModal from "@/components/modals/UniModal";
import { Input } from "@heroui/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface AddTagModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: FormValues) => void;
}

// Zod schema
const schema = z.object({
  tagName: z
    .string()
    .min(1, "Tag name is required")
    .max(50, "Tag name must be at most 50 characters"),
});

type FormValues = z.infer<typeof schema>;

function AddTagModal({ isOpen, onClose, onSave }: AddTagModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      tagName: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    onSave(data);
    reset(); // Clear the form after save
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <UniModal
        isOpen={isOpen}
        onClose={() => {
          onClose();
          reset(); // Optionally reset form when closing
        }}
        title="Add Tag"
        onSave={() => handleSubmit(onSubmit)()}
        saveButtonText="Add"
        cancelButtonText="Cancel"
        isLoading={false}
        
      >
        <div className="flex flex-col gap-2">
          <Input
            variant="bordered"
            label="Tag Name"
            labelPlacement="outside"
            placeholder="UI/UX"
            type="text"
            {...register("tagName")}
            isInvalid={!!errors.tagName}
            errorMessage={errors.tagName?.message}
          />
        </div>
      </UniModal>
    </form>
  );
}

export default AddTagModal;
