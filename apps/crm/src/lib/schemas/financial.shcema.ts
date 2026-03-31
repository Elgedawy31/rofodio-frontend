import { z } from "zod";

export const FinancialSchema = z.object({
  recordType: z.enum(["received", "payment"], {
    required_error: "Please select a type",
  }),
  contact: z.string().optional(),
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  amount: z.string().min(1, "Amount is required"),
  project: z.string().min(1, "project is required"),
  job: z.string().min(1, "Job is required"),
  payee: z.string().min(1, "Payee is required"),
  method: z.string().min(1, "Method is required"),
  dueDate: z.string().min(1, "Due Date is required"),
  commitmentDate: z.string().min(1, "Commitment Date is required"),
  referenceNumber: z.string().min(1, "Reference Number is required"),
  attachment: z.array(z.unknown()).optional(),
});

export type FinancialFormData = z.infer<typeof FinancialSchema>;
