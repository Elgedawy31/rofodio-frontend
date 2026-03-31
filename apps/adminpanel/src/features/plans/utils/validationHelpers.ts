import { z } from 'zod';
import { createPlanSchema, globalConfigSchema, updatePlanSchema } from '../schemas/planSchemas';
import type { PlanFormData } from '../types/plan';

export const validateCreatePlanStep = (step: number, formData: PlanFormData) => {
  try {
    if (step === 1) {
      // Create a temporary object that matches the schema structure
      const validationData = {
        name: formData.name,
        description: formData.description,
        status: formData.status,
        config: {
          global: {
            limits: {
              users: formData.config.global.limits.users,
              domains: formData.config.global.limits.domains,
              websites: formData.config.global.limits.websites,
            },
          },
        },
      };

      // For step 1, we don't need to validate modules
      const step1Schema = createPlanSchema
        .pick({
          name: true,
          description: true,
          status: true,
          config: true,
        })
        .extend({
          config: z.object({
            global: globalConfigSchema,
          }),
        });

      const result = step1Schema.safeParse(validationData);

      if (!result.success) {
        return {
          isValid: false,
          errors: result.error.issues.reduce(
            (acc, issue) => {
              acc[issue.path.join('.')] = issue.message;
              return acc;
            },
            {} as Record<string, string>
          ),
        };
      }
      return { isValid: true, errors: {} };
    }

    if (step === 2) {
      // First validate at least one module is selected
      createPlanSchema.pick({ modules: true }).parse({
        modules: formData.modules,
      });

      // Then validate each active module's required fields
      const moduleErrors: Record<string, string> = {};

      if (formData.modules.includes('VAULT')) {
        if (!formData.config.modules.VAULT?.limits.storageQouta) {
          moduleErrors['config.modules.VAULT.limits.storageQouta'] = 'Storage quota is required';
        }
        if (!formData.config.modules.VAULT?.limits.maxFileSize) {
          moduleErrors['config.modules.VAULT.limits.maxFileSize'] = 'Max file size is required';
        }
      }

      if (formData.modules.includes('MESSENGER')) {
        if (!formData.config.modules.MESSENGER?.limits.retention) {
          moduleErrors['config.modules.MESSENGER.limits.retention'] = 'Retention days is required';
        }
        if (!formData.config.modules.MESSENGER?.limits.interval) {
          moduleErrors['config.modules.MESSENGER.limits.interval'] = 'Interval is required';
        }
      }

      if (formData.modules.includes('MEETINGS')) {
        if (!formData.config.modules.MEETINGS?.limits.minutes) {
          moduleErrors['config.modules.MEETINGS.limits.minutes'] = 'Meeting minutes is required';
        }
        if (!formData.config.modules.MEETINGS?.limits.attendants) {
          moduleErrors['config.modules.MEETINGS.limits.attendants'] = 'Max attendants is required';
        }
      }

      if (formData.modules.includes('SOLARIS')) {
        if (!formData.config.modules.SOLARIS?.limits.tokens) {
          moduleErrors['config.modules.SOLARIS.limits.tokens'] = 'Token limit is required';
        }
      }

      if (formData.modules.includes('COMMUNICATION')) {
        if (!formData.config.modules.COMMUNICATION?.limits.maxSystemNumbers) {
          moduleErrors['config.modules.COMMUNICATION.limits.maxSystemNumbers'] = 'Max system numbers is required';
        }
        if (formData.config.modules.COMMUNICATION?.features?.calls && !formData.config.modules.COMMUNICATION?.limits.callMinutes) {
          moduleErrors['config.modules.COMMUNICATION.limits.callMinutes'] = 'Call minutes limit is required';
        }
        if (formData.config.modules.COMMUNICATION?.features?.sms && !formData.config.modules.COMMUNICATION?.limits.sms) {
          moduleErrors['config.modules.COMMUNICATION.limits.sms'] = 'SMS limit is required';
        }
        if (formData.config.modules.COMMUNICATION?.features?.mms && !formData.config.modules.COMMUNICATION?.limits.mms) {
          moduleErrors['config.modules.COMMUNICATION.limits.mms'] = 'MMS limit is required';
        }
      }

      if (formData.modules.includes('EMAILS')) {
        if (!formData.config.modules.EMAILS?.limits.maxEmails) {
          moduleErrors['config.modules.EMAILS.limits.maxEmails'] = 'Max emails is required';
        }
        if (!formData.config.modules.EMAILS?.limits.storageQouta) {
          moduleErrors['config.modules.EMAILS.limits.storageQouta'] = 'Storage quota is required';
        }
      }

      if (formData.modules.includes('CRM')) {
        if (!formData.config.modules.CRM?.limits.contacts) {
          moduleErrors['config.modules.CRM.limits.contacts'] = 'Contacts limit is required';
        }
        if (!formData.config.modules.CRM?.limits.projects) {
          moduleErrors['config.modules.CRM.limits.projects'] = 'Projects limit is required';
        }
      }

      if (Object.keys(moduleErrors).length > 0) {
        return { isValid: false, errors: moduleErrors };
      }
    }

    if (step === 3) {
      createPlanSchema.pick({ pricing: true }).parse({
        pricing: formData.pricing,
      });
    }

    return { isValid: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const newErrors = error.issues.reduce(
        (acc, issue) => {
          acc[issue.path.join('.')] = issue.message;
          return acc;
        },
        {} as Record<string, string>
      );
      return { isValid: false, errors: newErrors };
    }
    return { isValid: false, errors: {} };
  }
};

export const validateUpdatePlanStep = (step: number, formData: PlanFormData) => {
  try {
    if (step === 1) {
      const validationData = {
        name: formData.name,
        description: formData.description,
        status: formData.status,
        config: {
          global: {
            limits: {
              users: formData.config.global.limits.users,
              domains: formData.config.global.limits.domains,
              websites: formData.config.global.limits.websites,
            },
          },
        },
      };

      const step1Schema = updatePlanSchema
        .pick({
          name: true,
          description: true,
          status: true,
          config: true,
        })
        .extend({
          config: z.object({
            global: globalConfigSchema,
          }),
        });

      const result = step1Schema.safeParse(validationData);

      if (!result.success) {
        return {
          isValid: false,
          errors: result.error.issues.reduce(
            (acc, issue) => {
              acc[issue.path.join('.')] = issue.message;
              return acc;
            },
            {} as Record<string, string>
          ),
        };
      }
      return { isValid: true, errors: {} };
    }

    if (step === 2) {
      updatePlanSchema.pick({ modules: true }).parse({
        modules: formData.modules,
      });

      const moduleErrors: Record<string, string> = {};

      if (formData.modules.includes('VAULT')) {
        if (!formData.config.modules.VAULT?.limits.storageQouta) {
          moduleErrors['config.modules.VAULT.limits.storageQouta'] = 'Storage quota is required';
        }
        if (!formData.config.modules.VAULT?.limits.maxFileSize) {
          moduleErrors['config.modules.VAULT.limits.maxFileSize'] = 'Max file size is required';
        }
      }

      if (formData.modules.includes('MESSENGER')) {
        if (!formData.config.modules.MESSENGER?.limits.retention) {
          moduleErrors['config.modules.MESSENGER.limits.retention'] = 'Retention days is required';
        }
        if (!formData.config.modules.MESSENGER?.limits.interval) {
          moduleErrors['config.modules.MESSENGER.limits.interval'] = 'Interval is required';
        }
      }

      if (formData.modules.includes('MEETINGS')) {
        if (!formData.config.modules.MEETINGS?.limits.minutes) {
          moduleErrors['config.modules.MEETINGS.limits.minutes'] = 'Meeting minutes is required';
        }
        if (!formData.config.modules.MEETINGS?.limits.attendants) {
          moduleErrors['config.modules.MEETINGS.limits.attendants'] = 'Max attendants is required';
        }
      }

      if (formData.modules.includes('SOLARIS')) {
        if (!formData.config.modules.SOLARIS?.limits.tokens) {
          moduleErrors['config.modules.SOLARIS.limits.tokens'] = 'Token limit is required';
        }
      }

      if (formData.modules.includes('COMMUNICATION')) {
        if (!formData.config.modules.COMMUNICATION?.limits.maxSystemNumbers) {
          moduleErrors['config.modules.COMMUNICATION.limits.maxSystemNumbers'] = 'Max system numbers is required';
        }
        if (formData.config.modules.COMMUNICATION?.features?.calls && !formData.config.modules.COMMUNICATION?.limits.callMinutes) {
          moduleErrors['config.modules.COMMUNICATION.limits.callMinutes'] = 'Call minutes limit is required';
        }
        if (formData.config.modules.COMMUNICATION?.features?.sms && !formData.config.modules.COMMUNICATION?.limits.sms) {
          moduleErrors['config.modules.COMMUNICATION.limits.sms'] = 'SMS limit is required';
        }
        if (formData.config.modules.COMMUNICATION?.features?.mms && !formData.config.modules.COMMUNICATION?.limits.mms) {
          moduleErrors['config.modules.COMMUNICATION.limits.mms'] = 'MMS limit is required';
        }
      }

      if (formData.modules.includes('EMAILS')) {
        if (!formData.config.modules.EMAILS?.limits.maxEmails) {
          moduleErrors['config.modules.EMAILS.limits.maxEmails'] = 'Max emails is required';
        }
        if (!formData.config.modules.EMAILS?.limits.storageQouta) {
          moduleErrors['config.modules.EMAILS.limits.storageQouta'] = 'Storage quota is required';
        }
      }

      if (formData.modules.includes('CRM')) {
        if (!formData.config.modules.CRM?.limits.contacts) {
          moduleErrors['config.modules.CRM.limits.contacts'] = 'Contacts limit is required';
        }
        if (!formData.config.modules.CRM?.limits.projects) {
          moduleErrors['config.modules.CRM.limits.projects'] = 'Projects limit is required';
        }
      }

      if (Object.keys(moduleErrors).length > 0) {
        return { isValid: false, errors: moduleErrors };
      }
    }

    if (step === 3) {
      // For edit mode, we'll be more lenient with pricing validation
      // since the plan may already exist with these values
      const pricingErrors: Record<string, string> = {};

      // Validate trial duration
      if (!formData.pricing.trial.duration || formData.pricing.trial.duration < 1) {
        pricingErrors['pricing.trial.duration'] = 'Trial duration must be at least 1';
      }

      // Validate payment frequencies
      formData.pricing.paymentFrequency.forEach((freq, index) => {
        if (!freq.price || freq.price < 0) {
          pricingErrors[`pricing.paymentFrequency.${index}.price`] = 'Price must be positive';
        }
        if (!freq.interval || freq.interval < 1) {
          pricingErrors[`pricing.paymentFrequency.${index}.interval`] = 'Interval must be at least 1';
        }
      });

      if (Object.keys(pricingErrors).length > 0) {
        return { isValid: false, errors: pricingErrors };
      }
    }

    return { isValid: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const newErrors = error.issues.reduce(
        (acc, issue) => {
          acc[issue.path.join('.')] = issue.message;
          return acc;
        },
        {} as Record<string, string>
      );
      return { isValid: false, errors: newErrors };
    }
    return { isValid: false, errors: {} };
  }
};

export const validatePlanStep = (isEditMode: boolean, step: number, formData: PlanFormData) => {
  return isEditMode ? validateUpdatePlanStep(step, formData) : validateCreatePlanStep(step, formData);
};
