import { z } from 'zod';
import { permissionSchema } from './permissionSchema';

export const createUserSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  role: z.string().min(1, 'Role is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required'),
  country: z.string().min(1, 'Country is required'),
  city: z.string().min(1, 'City/State is required'),
  postalCode: z.string().min(1, 'Postal code is required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain at least one uppercase letter, one lowercase letter, one digit, and one special character.'
    ),
  memorablePhrase: z.string().optional(),
  permissions: z.object({
    plans: permissionSchema,
    uploads: permissionSchema,
    users: permissionSchema,
    billings: permissionSchema,
    workspace: permissionSchema,
    support: permissionSchema,
  }),
});

export const editUserSchema = createUserSchema.extend({
  status: z.enum(['active', 'inactive', 'suspend', 'banned']),
  oldPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain at least one uppercase letter, one lowercase letter, one digit, and one special character.'
    ),
});

export type CreateUserFormData = z.infer<typeof createUserSchema>;
export type EditUserFormData = z.infer<typeof editUserSchema>;
