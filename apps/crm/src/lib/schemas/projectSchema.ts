import { z } from "zod";
import { userSchema } from "./userSchema";

export const projectSchema = z.object({
  title: z.string().min(1, "Title is required"),
  type: z.string().min(1, "Project type is required"),
  address: z.string().min(1, "Address is required"),
  area: z.string().min(1, "Area is required"),
  budget: z.string().min(1, "Budget is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  updatedAt: z.date().optional(),
  description: z.string().min(1, "Description is required"),
  projectManager: z.string().min(1, "Project manager is required"),
  members: z.array(z.string()).min(1, "At least one member is required"),
  tags: z.array(z.string()).min(1, "At least one member is required"),
  files: z.array(z.unknown()).optional(),
  //   steps: z.array(projectSchema).min(1, "At least one step is required"),
});

export type projectInputs = z.infer<typeof projectSchema>;
