import React, { forwardRef, useImperativeHandle } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { NoteSchema, type NoteInputs } from "@/lib/schemas/notes.schema";
import UniTextInput from "@rofodio/ui/uni-text-input"
import Note from "@/types/note.type";

type EditNoteProps = {
  onSave?: (data: { title: string; description: string }) => void;
  note: Note;
};

export interface EditNoteFormRef {
  submitForm: () => void;
}

const EditNote = forwardRef<EditNoteFormRef, EditNoteProps>(
  ({ onSave, note }, ref) => {
    const {
      register,
      handleSubmit,
      formState: { errors },
      reset,
    } = useForm<NoteInputs>({
      resolver: zodResolver(NoteSchema),
      defaultValues: {
        title: note.title || "",
        description: note.description || "",
      },
    });

    const onSubmit = (data: { title: string; description: string }) => {
      onSave?.(data);
    };

    useImperativeHandle(ref, () => ({
      submitForm: () => {
        handleSubmit(onSubmit)();
      },
    }));

    return (
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-3 h-full"
      >
        <UniTextInput
          type="text"
          {...register("title")}
          placeholder="Title"
          label="Title"
          labelPlacement="outside"
          isInvalid={!!errors.title}
          errorMessage={errors.title?.message}
        />
        <UniTextInput
          type="textarea"
          {...register("description")}
          placeholder="Write a Note"
          label="Description"
          labelPlacement="outside"
          minRows={4}
          isInvalid={!!errors.description}
          errorMessage={errors.description?.message}
        />
      </form>
    );
  }
);

EditNote.displayName = "EditNote";

export default EditNote;
