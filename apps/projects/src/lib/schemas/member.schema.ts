import { z } from "zod";

export const MemberSchema = z.object({
  teamMember: z.string().min(1, "Team member is required"),
});
export type MemberInput = z.infer<typeof MemberSchema>;
