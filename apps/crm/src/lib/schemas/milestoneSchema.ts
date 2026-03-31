import { z } from "zod";

export const stepStyleSchema = z.object({
  icon: z.string(),
  bgColor: z.string().min(1, "Background color is required"),
  color: z.string().min(1, "Font color is required"),
});

export const stepSchema = z.object({
  id: z.number().optional(),
  order: z.number(),
  label: z.string().min(1, "Label is required"),
  shortName: z.string().optional(),
  style: stepStyleSchema,
  optional: z.boolean().optional(),
  completed: z.boolean().optional(),
  date: z.string().optional(),
  flagToAdd: z.string().optional(),
  flagToRemove: z.string().optional(),
  tagToAdd: z.string().optional(),
  tagToRemove: z.string().optional(),
  image: z
    .object({
      url: z.string().optional(),
      name: z.string().optional(),
      size: z.number().optional(),
    })
    .optional(),
  activeView: z.enum(["image", "icon"]).optional(),
});
export const milestoneSchema = z.object({
  name: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
});

export type stepInputs = z.infer<typeof stepSchema>;
export type milestoneInputs = z.infer<typeof milestoneSchema>;
