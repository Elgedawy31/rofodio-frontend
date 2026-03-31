import { z } from "zod";

export const documentSchema = z.object({
  files: z.array(z.unknown()),
  title: z.string().min(1, "title is required"),
  jobs: z.array(z.string()).min(1, "At least one job is required"),
  type: z.enum([
    "pdf",
    "doc",
    "docx",
    "xls",
    "xlsx",
    "png",
    "webp",
    "gif",
    "jpeg",
    "jpg",
  ]),
});

export type documentInputs = z.infer<typeof documentSchema>;
