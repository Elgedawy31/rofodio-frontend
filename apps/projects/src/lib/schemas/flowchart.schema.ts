import { z } from "zod";

export const flowchartSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters long")
    .max(100, "Title must be less than 100 characters")
    .trim(),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters long")
    .max(500, "Description must be less than 500 characters")
    .trim(),
  project: z.string().optional(),
  tags: z.array(z.string()).max(10, "Maximum 10 tags allowed").default([]),
});

export type FlowchartFormData = z.infer<typeof flowchartSchema>;
