import { z } from "zod";

export const WarrantyInputSchema = z.object({
  title: z.string().min(1, "Title is required"),
  job: z.string().min(1, "Job is required"),
  status: z.enum(["active", "expired", "cancelled"]),
  provider: z.string().min(1, "Provider is required"),
  startDate: z.string().min(1, "State Date is required"),
  endDate: z.string().min(1, "End Date is required"),
  documents: z.array(z.string()).optional(),
  note: z.string().min(1, "Note is required"),
});

export type WarrantyInput = z.infer<typeof WarrantyInputSchema>;
