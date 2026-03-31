import { z } from "zod";

export const CategoryScheme = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string(),
});

export type CategoryFormData = z.infer<typeof CategoryScheme>;
