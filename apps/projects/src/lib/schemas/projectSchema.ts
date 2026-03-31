import { z } from "zod";

export const projectSchema = z.object({
  // milestone: z.string().min(1, "Milestone is required"),
  milestone: z.string().optional(),
  kanbanTemplateId: z.string().optional(),
  location: z.string().min(1, "Location is required"),
  contact: z.string().min(1, "Contact is required"),
  name: z.string().min(1, "Title is required"),
  type: z.string().min(1, "Project type is required"),
  address: z.object({
    line1: z.string().min(1, "Address line 1 is required"),
    line2: z.string().optional(),
    zipCode: z.string().min(1, "Zip code is required"),
    city: z.string().min(1, "City is required"),
    state: z.string().min(1, "State is required"),
    country: z.string().min(1, "Country is required"),
  }),
  totalArea: z.string().min(1, "Total Area is required"),
  budget: z.string().min(1, "Budget is required"),
  startDate: z.string().min(1, "Start date is required"),
  estimatedEndDate: z.string().min(1, "Estimated End Date is required"),
  updatedAt: z.date().optional(),
  description: z.string().min(1, "Description is required"),
  projectManager: z.string().min(1, "Project manager is required"),
  teamMembers: z.array(z.string().min(1, "Member name cannot be empty")).min(1, "At least one member is required"),
  tags: z.array(z.string()).optional(),
  // tags: z
  //   .array(z.string().min(1, "Tag name cannot be empty"))
  //   .min(1, "At least one tag is required"),
  files: z.array(z.unknown()).optional(),

  //   steps: z.array(projectSchema).min(1, "At least one step is required"),
});

export type projectInputs = z.infer<typeof projectSchema>;
