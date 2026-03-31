import { z } from "zod";

export const NoteSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(3, "Description must be at least 3 characters"),
  teamMember: z.string().optional(),
});

export type NoteInputs = z.infer<typeof NoteSchema>;
