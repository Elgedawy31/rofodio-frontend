export const PROCEDURE_CATEGORIES = [
  "General",
  "Contacts",
  "Jobs",
  "Invoices",
] as const;

export const PROCEDURE_EVENTS = {
  CONTACT: {
    CREATED: "contact.created",
    UPDATED: "contact.updated",
    DELETED: "contact.deleted",
  },
  JOB: {
    CREATED: "job.created",
    UPDATED: "job.updated",
    DELETED: "job.deleted",
    STATUS_CHANGED: "job.status_changed",
  },
  INVOICE: {
    CREATED: "invoice.created",
    UPDATED: "invoice.updated",
    DELETED: "invoice.deleted",
    PAID: "invoice.paid",
    OVERDUE: "invoice.overdue",
  },
} as const;

export const PROCEDURE_OPERATORS = {
  EQUALS: "equals",
  NOT_EQUALS: "not_equals",
  CONTAINS: "contains",
  NOT_CONTAINS: "not_contains",
  STARTS_WITH: "starts_with",
  ENDS_WITH: "ends_with",
  GREATER_THAN: "greater_than",
  LESS_THAN: "less_than",
  GREATER_THAN_OR_EQUALS: "greater_than_or_equals",
  LESS_THAN_OR_EQUALS: "less_than_or_equals",
  IS_EMPTY: "is_empty",
  IS_NOT_EMPTY: "is_not_empty",
  IN: "in",
  NOT_IN: "not_in",
} as const;

export const PROCEDURE_FIELDS = {
  CONTACT: {
    NAME: "name",
    EMAIL: "email",
    PHONE: "phone",
    COMPANY: "company",
    TITLE: "title",
    STATUS: "status",
    TAGS: "tags",
  },
  JOB: {
    TITLE: "title",
    DESCRIPTION: "description",
    STATUS: "status",
    PRIORITY: "priority",
    ASSIGNEE: "assignee",
    DUE_DATE: "due_date",
    TAGS: "tags",
  },
  INVOICE: {
    NUMBER: "number",
    AMOUNT: "amount",
    STATUS: "status",
    DUE_DATE: "due_date",
    PAID_DATE: "paid_date",
    CUSTOMER: "customer",
  },
} as const;

export const PROCEDURE_STATUSES = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  DRAFT: "draft",
  ARCHIVED: "archived",
} as const;

export const PROCEDURE_EXECUTION_STATUSES = {
  SUCCESS: "success",
  ERROR: "error",
  PENDING: "pending",
} as const;
