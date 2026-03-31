import { z } from "zod";

export const mediaSchema = z.object({
  image: z.unknown(),
  jobs: z.array(z.string()).min(1, "At least one job is required"),
  description: z.string().min(1, "Description is required"),
});

export type mediaInputs = z.infer<typeof mediaSchema>;
