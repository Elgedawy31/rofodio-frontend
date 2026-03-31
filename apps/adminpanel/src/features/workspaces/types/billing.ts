// Billing frequency types for workspace subscription
export interface BillingFrequency {
  durationUnit: 'day' | 'week' | 'month' | 'year';
  price: number;
  interval: number;
  stripePriceId: string;
}

export interface WorkspaceBilling {
  frequency: BillingFrequency;
}

export interface WorkspaceSubscription {
  selectedPlan: string;
  billing: WorkspaceBilling;
}
