import { z } from "zod";

export const tagSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.string().min(1, "Category is required"),
  description: z.string().optional(),
  bgColor: z.string().min(1, "Background color is required"),
  color: z.string().min(1, "Text color is required"),
  icon: z.string().min(1, "Icon is required"),
  procedure: z.string().nullable(),
  removeProcedure: z.string().nullable(),
});
