export interface Invoice {
  id: string;
  object: string;
  account_country: string;
  account_name: string;
  amount_due: number;
  amount_paid: number;
  amount_remaining: number;
  billing_reason: string;
  created: number;
  currency: string;
  customer_email: string;
  customer_name: string;
  customer_phone: string;
  due_date: number;
  status: string;
  subtotal: number;
  total: number;
  lines: {
    data: Array<{
      id: string;
      object: string;
      amount: number;
      currency: string;
      description: string;
      metadata: {
        workspaceId: string;
      };
      period: {
        end: number;
        start: number;
      };
      product: {
        id: string;
        name: string;
        description: string;
        metadata: {
          planId: string;
        };
      };
    }>;
  };
}

export interface BillingSummary {
  billingSummary: {
    totalInvoices: number;
    pendingInvoices: number;
    paidInvoices: number;
    overdueInvoices: number;
    upcomingInvoices: Invoice[];
    revenue: number;
  };
}
