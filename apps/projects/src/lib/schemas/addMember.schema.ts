import { z } from 'zod';

export const AddMemberSchema = z.object({
    job: z.string().optional(),
    position: z.string().min(1, 'Position is required'), 
    accessLevel: z.string(
            z.enum(['standard_access', 'admin_access', 'limited_access'], {
                required_error: 'Invalid access level',
            })
        )
        .min(1, 'At least one access level must be selected'), 
    responsibilities: z
        .array(
            z.enum(['project_planning', 'team_management', 'resource_allocation', 'reporting'], {
                required_error: 'Invalid responsibility',
            })
        )
        .min(1, 'At least one responsibility must be selected'),
});

export type AddMemberFormData = z.infer<typeof AddMemberSchema>;
