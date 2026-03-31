interface PlanDetails {
  id: number;
  name: string;
  description: string;
  bestFor: string;
  subscriptions: number;
  price: number;
  features: {
    users: number;
    services: Array<{
      name: string;
      description: string;
      included: boolean;
    }>;
    additionalFeatures: string[];
  };
}

export interface Plan {
  id: number;
  name: string;
  description: string;
  price: string;
  users: number;
  type: string;
  status: 'Active' | 'Inactive';
}

// Mock workspace data
export const mockWorkspaceData = [
  {
    id: 1,
    name: 'Workspace Name',
    capacity: '40 MB / 1 GB',
    subscriptionDate: '15/3/2025',
    billingCycle: '3 months',
    payingDate: '15/6/2025',
  },
  {
    id: 2,
    name: 'Workspace Name',
    capacity: '40 MB / 1 GB',
    subscriptionDate: '15/3/2025',
    billingCycle: '3 months',
    payingDate: '15/6/2025',
  },
  {
    id: 3,
    name: 'Workspace Name',
    capacity: '40 MB / 1 GB',
    subscriptionDate: '15/3/2025',
    billingCycle: '3 months',
    payingDate: '15/6/2025',
  },
  {
    id: 4,
    name: 'Workspace Name',
    capacity: '40 MB / 1 GB',
    subscriptionDate: '15/3/2025',
    billingCycle: '3 months',
    payingDate: '15/6/2025',
  },
  {
    id: 5,
    name: 'Workspace Name',
    capacity: '40 MB / 1 GB',
    subscriptionDate: '15/3/2025',
    billingCycle: '3 months',
    payingDate: '15/6/2025',
  },
];

// Mock data - replace with actual API call
export const mockPlanData: PlanDetails = {
  id: 1,
  name: 'Standard Plan',
  description: 'A balanced option for small to medium teams to manage workspaces and essential services effectively.',
  bestFor: 'Small teams that need essential tools with clear usage limits.',
  subscriptions: 359,
  price: 40,
  features: {
    users: 100,
    services: [
      {
        name: 'Email Service',
        description: 'Up to 1,000 emails/month - 30 GB Storage',
        included: true,
      },
      {
        name: 'CRM',
        description: 'Store up to 500 contacts',
        included: true,
      },
      {
        name: 'Messenger',
        description: 'Up to 3 default channels',
        included: true,
      },
      {
        name: 'Vault',
        description: '10 GB of secure storage - Internal file sharing',
        included: true,
      },
    ],
    additionalFeatures: ['1 custom domain per company', 'Role based user management', 'Email & chat support'],
  },
};

export const initialData: Plan[] = [
  {
    id: 1,
    name: 'Basic Plan',
    description: 'A balanced option for small to medium teams to manage workspaces and essential services effectively.',
    price: '$70',
    users: 4575,
    type: 'Standard',
    status: 'Active',
  },
  {
    id: 2,
    name: 'Basic Plan',
    description: 'A balanced option for small to medium teams to manage workspaces and essential services effectively.',
    price: '$70',
    users: 4575,
    type: 'Standard',
    status: 'Active',
  },
  {
    id: 3,
    name: 'Basic Plan',
    description: 'A balanced option for small to medium teams to manage workspaces and essential services effectively.',
    price: '$70',
    users: 4575,
    type: 'Customized',
    status: 'Inactive',
  },
  {
    id: 4,
    name: 'Basic Plan',
    description: 'A balanced option for small to medium teams to manage workspaces and essential services effectively.',
    price: '$70',
    users: 4575,
    type: 'Customized',
    status: 'Active',
  },
];
