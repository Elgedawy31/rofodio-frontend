import { z } from 'zod';

export const AddMemberSchema = z.object({
    projectRole: z.string().min(1, 'Project Role is required'), 
    assignToJob: z.enum(['job1', 'job2'], {
        required_error: 'Please select a job', 
    }),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    accessLevel: z.string(
            z.enum(['standard', 'admin', 'limited'], {
                required_error: 'Invalid access level',
            })
        )
        .min(1, 'At least one access level must be selected'), 
    responsibilities: z
        .array(
            z.enum(['planing', 'management', 'resource', 'reporting'], {
                required_error: 'Invalid responsibility',
            })
        )
        .min(1, 'At least one responsibility must be selected'),
});

export type AddMemberFormData = z.infer<typeof AddMemberSchema>;
