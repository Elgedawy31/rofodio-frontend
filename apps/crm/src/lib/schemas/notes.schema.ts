import { z } from "zod";

export const NoteSchema = z.object({
  title: z.string().min(3, "Title cannot be less than 3 characters"),
  description: z.string().min(1, "Description is required"),
  document: z.unknown().optional(),
});

export type NoteInputs = z.infer<typeof NoteSchema>;
