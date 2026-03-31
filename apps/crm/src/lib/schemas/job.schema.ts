import { z } from "zod";

// Define the tags enum separately for reuse
const TagEnum = z.enum(["tag1", "tag2", "tag3"]);
const TeamMemberEnum = z.enum(["member1", "member2", "member3"]);


export const JobSchema = z.object({
  title: z.string().min(1, "Title is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  description: z.string().min(1, "Description is required"),
  budget: z.string().min(1, "Budget is required"),
  // Allow either a single tag or an array of tags
  tags: z.array(TagEnum).min(1, "Please select at least one tag"),
  projectManager: z.string().min(1, "Project manager is required"),
  teamMembers: z.array(TeamMemberEnum).min(1, "Please select at least one team member"),
});

export type JobFormData = z.infer<typeof JobSchema>;

// Export the TagEnum type if needed elsewhere
export type TagType = z.infer<typeof TagEnum>;