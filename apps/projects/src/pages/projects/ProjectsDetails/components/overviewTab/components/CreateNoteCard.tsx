import React from "react";
import { Save } from "lucide-react";
import { Textarea, Input } from "@heroui/react";
import UniCard from "@rofodio/ui/uni-card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { NoteSchema, type NoteInputs } from "@/lib/schemas/notes.schema";

interface CreateNoteCardProps {
  onSave: (data: NoteInputs) => Promise<void>;
  isSaving: boolean;
}

const CreateNoteCard: React.FC<CreateNoteCardProps> = ({
  onSave,
  isSaving,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<NoteInputs>({
    resolver: zodResolver(NoteSchema),
    defaultValues: {
      title: "",
      description: "",
    },
  });

  const onSubmit = async (data: NoteInputs) => {
    await onSave(data);
    reset();
  };

  return (
    <UniCard>
      <div>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-3 h-full"
        >
          <Input
            {...register("title")}
            placeholder="Title"
            className="w-full border-none focus:ring-0 p-0"
            isInvalid={!!errors.title}
            errorMessage={errors.title?.message}
          />
          <Textarea
            {...register("description")}
            placeholder="Write a Note"
            className="w-full resize-none border-none focus:ring-0 p-0 flex-grow"
            minRows={4}
            isInvalid={!!errors.description}
            errorMessage={errors.description?.message}
          />
          <button
            type="submit"
            disabled={isSaving}
            className="w-fit flex items-center gap-2 px-4 py-2 text-primary-600 dark:text-primary-400 rounded-md hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            {isSaving ? "Saving..." : "Save Note"}
          </button>
        </form>
      </div>
    </UniCard>
  );
};

export default CreateNoteCard;
