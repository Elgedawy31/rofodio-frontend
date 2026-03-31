import { z } from "zod";

export const WarrentySchema = z.object({
  title: z.string().min(1, "Title is required"),
  job: z.string().min(1, "Job is required"),
  provider: z.string().min(1, "Provider is required"),
  startDate: z.string().min(1, "State Date is required"),
  endDate: z.string().min(1, "End Number is required"),
  notes: z.string().min(1, "Notes is required"),
});

export type WarrentyFormData = z.infer<typeof WarrentySchema>;
