import { ReactNode } from "react";
import { Task } from "./TasksKanban";

export interface TaskCard {
  _id: string;
  title: string;
  description?: string;
  status: string;
  startDate?: string | Date;
  deadline?: string | Date;
  type?: string;
  project?: {
    name?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface Column {
  tasks: Task[];
  [key: string]: any;
}

export interface TasksResponse {
  columns?: Column[];
  [key: string]: any;
}

export interface Event {
  id?: string;
  startDate: string | Date;
  deadline: string | Date;
  title: string;
  [key: string]: any;
}

export interface GoogleEvent {
  id: string;
  eventStart: Date;
  eventEnd: Date;
  eventName: string;
  eventColor: string;
  description: string;
  status: string;
  type: string;
}

export interface GoogleAccount {
  email: string;
  token: string;
}

export interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
}

export interface LayoutItem {
  [key: string]: ReactNode;
}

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
  totalInvoices: number;
  pendingInvoices: number;
  paidInvoices: number;
  overdueInvoices: number;
  upcomingInvoices: Invoice[];
  revenue: number;
}
