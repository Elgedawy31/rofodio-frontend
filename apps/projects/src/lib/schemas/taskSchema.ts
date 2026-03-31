import { z } from "zod";

export const taskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  priority: z.enum(["low", "medium", "high"]),
  startDate: z.string().min(1, "Start Date is required"),
  endDate: z.string().min(1, "End Date is required"),
  // teamMembers: z.array(z.string()).min(1, "At least one member is required"),
  teamMembers: z.array(z.string().min(1, "Member name cannot be empty")).min(1, "At least one member is required"),
  status: z.enum(["pending", "inProgress", "completed", "onHold", "cancelled"]).default("pending"),
  kanbanColumn: z.string().optional(),
});

export type taskInputs = z.infer<typeof taskSchema>;
