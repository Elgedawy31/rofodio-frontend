import UniModal from "@/components/modals/UniModal";
import { Input } from "@heroui/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

interface AddPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: FormValues) => void;
}

const schema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type FormValues = z.infer<typeof schema>;

function AddPasswordModal({ isOpen, onClose, onSave }: AddPasswordModalProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    onSave(data);
    reset(); 
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <UniModal
        isOpen={isOpen}
        onClose={() => {
          onClose();
          reset();
        }}
        title="Add Password"
        onSave={() => handleSubmit(onSubmit)()}
        saveButtonText="Save"
        cancelButtonText="Cancel"
        isLoading={false}
        size="lg"
      >
        <div className="flex flex-col gap-4">
          <Input
            variant="bordered"
            label="Username"
            labelPlacement="outside"
            placeholder="Enter your username"
            type="text"
            {...register("username")}
            isInvalid={!!errors.username}
            errorMessage={errors.username?.message}
          />

          <Input
            variant="bordered"
            label="Password"
            labelPlacement="outside"
            placeholder="Enter your password"
            type="password"
            {...register("password")}
            isInvalid={!!errors.password}
            errorMessage={errors.password?.message}
          />
        </div>
      </UniModal>
    </form>
  );
}

export default AddPasswordModal;
