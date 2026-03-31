import { z } from "zod";

const StepSchema = z.object({
  id: z.number(),
  order: z.number(),
  label: z.string(),
  shortName: z.string(),
  style: z.object({
    icon: z.string(),
    bgColor: z.string(),
    color: z.string(),
  }),
  optional: z.boolean(),
  completed: z.boolean(),
  date: z.string(),
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const MilestoneSchema = z.object({
  _id: z.string(),
  id: z.string().optional(),
  name: z.string(),
  steps: z.array(StepSchema),
  category: z.string().optional(),
  description: z.string().optional(),
  activeStep: z.number().optional(),
});

export const JobSchema = z.object({
  title: z.string().min(1, "Title is required"),
  startDate: z.string().min(1, "Start date is required"),
  estimatedEndDate: z.string().min(1, "End date is required"),
  kanbanTemplateId: z.string().optional(),
  description: z.string().min(1, "Description is required"),
  media: z.array(z.unknown()).optional(),
  budget: z.string().min(1, "Budget is required"),
  tags: z.array(z.string()).optional(),
  teamManager: z.string().min(1, "Team manager is required"),
  teamMembers: z
    .array(z.string().min(1, "Member name cannot be empty"))
    .min(1, "Please select at least one team member"),
  files: z.array(z.any()).optional(),
  documents: z.array(z.string()).optional(),
  milestone: z
    .union([
      z.string(),
      z.object({
        _id: z.string(),
        name: z.string(),
        steps: z.array(StepSchema),
        category: z.string().optional(),
        description: z.string().optional(),
        activeStep: z.number().optional(),
      }),
    ])
    .optional(),
});

export type Step = z.infer<typeof StepSchema>;
export type Milestone = z.infer<typeof MilestoneSchema>;

export type JobFormData = z.infer<typeof JobSchema>;
