import { z } from 'zod';

const moduleNameSchema = z.enum(['MESSENGER', 'EMAILS', 'MEETINGS', 'CRM', 'VAULT', 'COMMUNICATION', 'SOLARIS']);

const messengerConfigSchema = z.object({
  limits: z.object({
    retention: z.number().min(0, 'Retention must be positive'),
    interval: z.number().min(0, 'Interval must be positive'),
  }),
});

const emailsConfigSchema = z.object({
  limits: z.object({
    maxEmails: z.number().min(0, 'Max emails must be positive'),
    storageQouta: z.number().min(0, 'Storage quota must be positive'),
  }),
});

const solarisConfigSchema = z.object({
  limits: z.object({
    tokens: z.number().min(0, 'Tokens must be positive'),
  }),
});

const meetingsConfigSchema = z.object({
  limits: z.object({
    minutes: z.number().min(0, 'Minutes must be positive'),
    attendants: z.number().min(0, 'Attendants must be positive'),
  }),
});

const crmConfigSchema = z.object({
  limits: z.object({
    projects: z.number().min(0, 'Projects must be positive'),
    contacts: z.number().min(0, 'Contacts must be positive'),
  }),
});

const communicationConfigSchema = z.object({
  limits: z.object({
    callMinutes: z.number().min(0, 'Call minutes must be positive'),
    sms: z.number().min(0, 'SMS must be positive'),
    mms: z.number().min(0, 'MMS must be positive'),
    maxSystemNumbers: z.number().min(0, 'System numbers must be positive'),
  }),
  features: z.object({
    calls: z.boolean(),
    callRecording: z.boolean(),
    sms: z.boolean(),
    mms: z.boolean(),
  }),
});

const vaultConfigSchema = z.object({
  limits: z.object({
    storageQouta: z.number().min(0, 'Storage quota must be positive'),
    maxFileSize: z.number().min(0, 'Max file size must be positive'),
  }),
});

export const globalConfigSchema = z.object({
  limits: z.object({
    users: z.number().min(1, 'Users is required'),
    domains: z.number().min(1, 'Domains is required'),
    websites: z.number().min(1, 'Websites is required'),
  }),
});

const frequencySchema = z.object({
  durationUnit: z.enum(['day', 'week', 'month', 'year']),
  price: z.number().min(0, 'Price must be positive'),
  interval: z.number().min(0, 'Interval must be positive'),
});

const pricingSchema = z.object({
  trial: z.object({
    duration: z.number().min(0, 'Duration must be positive'),
    durationUnit: z.enum(['days', 'weeks', 'months']),
  }),
  paymentType: z.enum(['prepaid', 'postpaid', 'loc']),
  paymentFrequency: z.array(frequencySchema),
});

const planConfigSchema = z.object({
  global: globalConfigSchema,
  modules: z.object({
    MESSENGER: messengerConfigSchema.optional(),
    EMAILS: emailsConfigSchema.optional(),
    SOLARIS: solarisConfigSchema.optional(),
    MEETINGS: meetingsConfigSchema.optional(),
    CRM: crmConfigSchema.optional(),
    COMMUNICATION: communicationConfigSchema.optional(),
    VAULT: vaultConfigSchema.optional(),
  }),
});

export const createPlanSchema = z.object({
  name: z.string().min(1, 'Plan name is required').max(255, 'Plan name too long'),
  description: z.string().min(1, 'Description is required').max(1000, 'Description too long'),
  modules: z.array(moduleNameSchema),
  isActive: z.boolean(),
  status: z.enum(['public', 'private']),
  planType: z.enum(['STANDARD', 'CUSTOM']),
  config: planConfigSchema,
  pricing: pricingSchema,
});

export const updatePlanSchema = createPlanSchema.partial();

export type CreatePlanFormData = z.infer<typeof createPlanSchema>;
export type UpdatePlanFormData = z.infer<typeof updatePlanSchema>;
