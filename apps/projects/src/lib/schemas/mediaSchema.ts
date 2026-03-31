import { z } from "zod";

export const mediaSchema = z.object({
  image: z.unknown(),
  // jobs: z.array(z.string()).min(1, "job is required"),
  job: z.string().min(1, "Job is required"),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
});

export type mediaInputs = z.infer<typeof mediaSchema>;
