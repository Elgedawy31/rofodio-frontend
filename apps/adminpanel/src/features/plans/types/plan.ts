import type { Workspace } from '@/features/workspaces/types';

export type PlanPricing = {
  trial: {
    duration: number;
    durationUnit: 'days' | 'weeks' | 'months';
  };
  paymentType: 'prepaid' | 'postpaid' | 'loc';
  paymentFrequency: Array<{
    durationUnit: 'day' | 'week' | 'month' | 'year';
    price: number;
    interval: number;
    stripePriceId: string;
  }>;
};

export type ModuleName = 'MESSENGER' | 'EMAILS' | 'MEETINGS' | 'CRM' | 'VAULT' | 'COMMUNICATION' | 'SOLARIS';

export type ModuleLimits = {
  users?: number | null;
  domains?: number;
  websites?: number;
  retention?: number;
  interval?: string;
  maxEmails?: number;
  storageQouta?: number;
  tokens?: number;
  minutes?: number;
  attendants?: number;
  contacts?: number;
  projects?: number;
  callMinutes?: number;
  sms?: number;
  mms?: number;
  maxSystemNumbers?: number;
  maxFileSize?: number;
};

export type ModuleFeatures = {
  calls?: boolean;
  callRecording?: boolean;
  sms?: boolean;
  mms?: boolean;
};

export type ModuleConfig = {
  limits: ModuleLimits;
  features?: ModuleFeatures;
};

export type PlanConfig = {
  global: {
    limits: {
      users: number | null;
      domains: number;
      websites: number;
    };
  };
  modules: Record<ModuleName, ModuleConfig>;
};

export type Plan = {
  _id: string;
  name: string;
  description: string;
  modules: ModuleName[];
  isActive: boolean;
  status: 'public' | 'private';
  planType: 'STANDARD' | 'CUSTOM';
  config: PlanConfig;
  pricing: PlanPricing;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
};

export interface Meta {
  count: number;
  limit: number;
  page: number;
  totalPages: number;
}

export type PlansRespose = {
  meta: Meta;
  plans: Plan[];
};

export type PlanFormData = {
  name: string;
  description: string;
  modules: ModuleName[];
  isActive: boolean;
  status: 'public' | 'private';
  planType: 'STANDARD' | 'CUSTOM';
  config: {
    global: {
      limits: {
        users?: number;
        domains?: number;
        websites?: number;
      };
    };
    modules: Record<
      ModuleName,
      {
        limits: ModuleLimits;
        features?: ModuleFeatures;
      }
    >;
  };
  pricing: {
    trial: {
      duration: number | undefined;
      durationUnit: 'days' | 'weeks' | 'months' | 'years';
    };
    paymentType: 'prepaid' | 'postpaid' | 'loc';
    paymentFrequency: Array<{
      durationUnit: 'day' | 'week' | 'month' | 'year';
      price: number | undefined;
      interval: number | undefined;
      stripePriceId?: string;
    }>;
  };
};

export type PlanDetailsStepProps = {
  formData: Pick<PlanFormData, 'name' | 'description' | 'isActive' | 'status' | 'config'>;
  onInputChange: (field: string, value: string | boolean | number) => void;
  errors: Record<string, string>;
};

export type PlanServicesStepProps = {
  formData: {
    modules: ModuleName[];
    config: {
      modules: Record<
        ModuleName,
        {
          limits: ModuleLimits;
          features?: ModuleFeatures;
        }
      >;
    };
  };
  onInputChange: (
    field: string,
    value:
      | string
      | boolean
      | number
      | undefined
      | string[]
      | {
          calls?: boolean;
          callRecording?: boolean;
          sms?: boolean;
          mms?: boolean;
        }
  ) => void;
  errors: Record<string, string>;
};

export type PlanBillingStepProps = {
  formData: {
    pricing: PlanFormData['pricing'];
  };
  onInputChange: (field: string, value: string | number | undefined) => void;
  onPaymentFrequencyChange: (index: number, field: string, value: string | number) => void;
  onAddMoreFrequency: () => void;
  onRemoveFrequency: (index: number) => void;
  errors: Record<string, string>;
};

export type PlanReviewStepProps = {
  formData: PlanFormData;
};

export interface WorkspacesByPlanIdResponse {
  meta: {
    limit: number;
    page: number;
    totalPages: number;
    count: number;
    planId: string;
  };
  workspaces: Workspace[];
}
