export interface InvoiceListResponse {
  data: Invoice[];
  pagination: {
    has_more: boolean;
    limit: number;
    next_cursor: string;
    prev_cursor: string;
  };
}

export interface Invoice {
  id: string;
  object: 'invoice';
  account_country: string;
  account_name: string;
  account_tax_ids: null | string[];
  amount_due: number;
  amount_overpaid: number;
  amount_paid: number;
  amount_remaining: number;
  amount_shipping: number;
  application: null | string;
  attempt_count: number;
  attempted: boolean;
  auto_advance: boolean;
  automatic_tax: AutomaticTax;
  automatically_finalizes_at: number | null;
  billing_reason: string;
  collection_method: string;
  created: number;
  currency: string;
  custom_fields: null | unknown[];
  customer: string;
  customer_address: Address;
  customer_email: string;
  customer_name: string;
  customer_phone: string;
  customer_shipping: null | unknown;
  customer_tax_exempt: string;
  customer_tax_ids: any[];
  default_payment_method: string | null;
  default_source: string | null;
  default_tax_rates: any[];
  description: string | null;
  discounts: any[];
  due_date: number;
  effective_at: number;
  ending_balance: number;
  footer: string | null;
  from_invoice: null | unknown;
  hosted_invoice_url: string;
  invoice_pdf: string;
  issuer: {
    type: string;
  };
  last_finalization_error: null | unknown;
  latest_revision: null | unknown;
  lines: InvoiceLines;
  livemode: boolean;
  metadata: Record<string, string>;
  next_payment_attempt: number | null;
  number: string;
  on_behalf_of: string | null;
  parent: InvoiceParent;
  payment_settings: PaymentSettings;
  period_end: number;
  period_start: number;
  post_payment_credit_notes_amount: number;
  pre_payment_credit_notes_amount: number;
  receipt_number: string | null;
  rendering: unknown | null;
  shipping_cost: null | unknown;
  shipping_details: null | unknown;
  starting_balance: number;
  statement_descriptor: string | null;
  status: 'open' | 'paid' | 'uncollectible' | 'void';
  status_transitions: {
    finalized_at: number | null;
    marked_uncollectible_at: number | null;
    paid_at: number | null;
    voided_at: number | null;
  };
  subtotal: number;
  subtotal_excluding_tax: number;
  test_clock: string | null;
  total: number;
  total_discount_amounts: any[];
  total_excluding_tax: number;
  total_pretax_credit_amounts: any[];
  total_taxes: any[];
  webhooks_delivered_at: number;
}

interface AutomaticTax {
  disabled_reason: string | null;
  enabled: boolean;
  liability: string | null;
  provider: string | null;
  status: string | null;
}

interface Address {
  city: string;
  country: string;
  line1: string | null;
  line2: string | null;
  postal_code: string;
  state: string | null;
}

interface InvoiceLines {
  object: 'list';
  data: LineItem[];
  has_more: boolean;
  total_count: number;
  url: string;
}

interface LineItem {
  id: string;
  object: 'line_item';
  amount: number;
  currency: string;
  description: string;
  discount_amounts: any[];
  discountable: boolean;
  discounts: any[];
  invoice: string;
  livemode: boolean;
  metadata: {
    workspaceId: string;
  };
  parent: {
    invoice_item_details: null;
    subscription_item_details: {
      invoice_item: null;
      proration: boolean;
      proration_details: {
        credited_items: null;
      };
      subscription: string;
      subscription_item: string;
    };
    type: 'subscription_item_details';
  };
  period: {
    end: number;
    start: number;
  };
  pretax_credit_amounts: any[];
  pricing: {
    price_details: {
      price: string;
      product: string;
    };
    type: string;
    unit_amount_decimal: string;
  };
  quantity: number;
  taxes: any[];
  product: {
    id: string;
    object: string;
    active: boolean;
    attributes: string[];
    created: number;
    default_price: null | string;
    description: string;
    images: string[];
    livemode: boolean;
    marketing_features: string[];
    metadata: {
      planId: string;
    };
    name: string;
    package_dimensions: null | string;
    shippable: null | boolean;
    statement_descriptor: null | string;
    tax_code: null | string;
    type: string;
    unit_label: null | string;
    updated: number;
    url: null | string;
  };
}

interface SubscriptionDetails {
  metadata: {
    workspaceId: string;
  };
  subscription: string;
}

interface InvoiceParent {
  quote_details: null;
  subscription_details: SubscriptionDetails;
  type: string;
}

interface PaymentSettings {
  default_mandate: string | null;
  payment_method_options: PaymentMethodOptions | null;
  payment_method_types: string[] | null;
}

interface PaymentMethodOptions {
  acss_debit?: any;
  bancontact?: any;
  card?: {
    request_three_d_secure: 'automatic' | 'any' | 'challenge_only';
  };
  customer_balance?: any;
  konbini?: any;
  sepa_debit?: any;
  us_bank_account?: any;
}

export interface IInvoiceInitalData {
  isOpen: boolean;
  billingNumber: string;
  workspaceId: string;
  id: string;
}

//* Get billings statics interfaces

export interface BillingSummaryResponse {
  billingSummary: BillingSummary;
}

export interface BillingSummary {
  totalInvoices: number;
  pendingInvoices: number;
  paidInvoices: number;
  overdueInvoices: number;
  upcomingInvoices: Invoice[];
  revenue: number;
}
