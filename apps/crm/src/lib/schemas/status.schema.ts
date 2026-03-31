import { z } from "zod";

export const statusSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.string().min(1, "Category is required"),
  bgColor: z.string().min(1, "Background color is required"),
  color: z.string().min(1, "Font color is required"),
  icon: z.string().min(1, "Icon is required"),
  description: z.string().optional(),
});

export type StatusFormData = z.infer<typeof statusSchema>;
