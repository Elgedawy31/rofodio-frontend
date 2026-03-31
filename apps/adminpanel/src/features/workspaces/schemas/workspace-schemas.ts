import { z } from 'zod';

export const workspaceInfoSchema = z.object({
  workspaceName: z.string().min(1, 'Workspace name is required').min(2, 'Workspace name must be at least 2 characters'),
  domain: z
    .string()
    .min(1, 'Domain is required')
    .regex(/^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/, 'Please enter a valid domain'),
  phoneNumber: z
    .string()
    .min(1, 'Phone number is required')
    .regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number'),
  country: z.string().min(1, 'Country is required').min(2, 'Country must be at least 2 characters'),
  cityState: z.string().min(1, 'City/State is required').min(2, 'City/State must be at least 2 characters'),
  postalCode: z
    .string()
    .min(1, 'Postal code is required')
    .regex(/^[0-9]{5,10}$/, 'Please enter a valid postal code'),
  isActive: z.boolean(),
  logo: z.array(z.instanceof(File)).min(1, 'Logo is required'),
});

export type WorkspaceInfoFormData = z.infer<typeof workspaceInfoSchema>;

export const adminInfoSchema = z.object({
  ownerName: z
    .string()
    .min(1, 'Owner name is required')
    .regex(/^[a-zA-Z\s.'-]{2,100}$/, 'Full name must be 2-100 characters and contain only letters, spaces, periods, apostrophes, and hyphens'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(8, 'Password must be at least 8 characters')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
    ),
  phoneNumber: z
    .string()
    .min(1, 'Phone number is required')
    .regex(/^\+?[1-9]\d{1,14}$/, 'Please enter a valid phone number'),
  country: z.string().min(1, 'Country is required').min(2, 'Country must be at least 2 characters'),
  cityState: z.string().min(1, 'City/State is required').min(2, 'City/State must be at least 2 characters'),
});

export type AdminInfoFormData = z.infer<typeof adminInfoSchema>;

// Billing frequency schema for payment options
export const billingFrequencySchema = z.object({
  durationUnit: z.enum(['day', 'week', 'month', 'year'], {
    required_error: 'Duration unit is required',
  }),
  price: z.number().min(0, 'Price must be a positive number'),
  interval: z.number().min(1, 'Interval must be at least 1'),
  stripePriceId: z.string().optional(),
});

export const subscriptionPlanSchema = z.object({
  selectedPlan: z.string().min(1, 'Please select a subscription plan'),
  billing: z.object({
    frequency: billingFrequencySchema,
  }),
});

export type BillingFrequencyFormData = z.infer<typeof billingFrequencySchema>;
export type SubscriptionPlanFormData = z.infer<typeof subscriptionPlanSchema>;

// Schema for the complete multi-step form (can be extended as other steps are added)
export const createWorkspaceSchema = z.object({
  workspaceInfo: workspaceInfoSchema,
  adminInfo: adminInfoSchema,
  subscriptionPlan: subscriptionPlanSchema,
});

export type CreateWorkspaceFormData = z.infer<typeof createWorkspaceSchema>;
