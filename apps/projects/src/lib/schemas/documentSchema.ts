import { z } from "zod";

export const documentSchema = z.object({
  file: z.unknown(),
  title: z.string().min(1, "title is required"),
});

export type documentInputs = z.infer<typeof documentSchema>;
