import { z } from "zod";

export const stepStyleSchema = z.object({
  icon: z.string(),
  bgColor: z.string().min(1, "Background color is required"),
  color: z.string().min(1, "Font color is required")
});

export const stepSchema = z.object({
  label: z.string().min(1, "Label is required"),
  image: z.string(),
  style: stepStyleSchema
});
export const milestoneSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
  category: z.enum(["development", "projects", "contacts", "jobs"], {
    required_error: "Please select a category",
  }),
  steps: z.array(stepSchema).min(1, "At least one step is required"),
});

export type stepInputs = z.infer<typeof stepSchema>;
export type milestoneInputs = z.infer<typeof milestoneSchema>;