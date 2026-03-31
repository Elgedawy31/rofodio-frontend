import { z } from "zod";

export const taskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  jobs: z.array(z.string()).min(1, "At least one job is required"),
  description: z.string().min(1, "Description is required"),
  members: z.array(z.string()).min(1, "At least one member is required"),
  priority: z.enum(["low", "medium", "high"]),
  status: z.enum(["pending", "inProgress", "completed"]),
  startDate: z.string().min(1, "Start Date is required"),
  endDate: z.string().min(1, "End Date is required"),
});

export type taskInputs = z.infer<typeof taskSchema>;
