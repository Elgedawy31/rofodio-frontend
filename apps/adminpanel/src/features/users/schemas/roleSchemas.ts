import { z } from 'zod';
import { permissionSchema } from './permissionSchema';

export const createRoleSchema = z.object({
  name: z.string().min(1, 'Role name is required').min(2, 'Role name must be at least 2 characters'),
  description: z.string().min(1, 'Description is required').min(4, 'Description must be at least 10 characters'),
  // levelOfControl: z.enum(['Full', 'High', 'Medium', 'Low']),
  permissions: z.object({
    plans: permissionSchema,
    uploads: permissionSchema,
    users: permissionSchema,
    billings: permissionSchema,
    workspace: permissionSchema,
    support: permissionSchema,
  }),
});

export const editRoleSchema = createRoleSchema.extend({});

export type RoleFormData = z.infer<typeof createRoleSchema>;
export type EditRoleFormData = z.infer<typeof editRoleSchema>;
