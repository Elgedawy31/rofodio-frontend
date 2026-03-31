import { z } from "zod";

const actionSchema = z.object({
  order: z.number(),
  command: z.string(),
  component: z.object({
    name: z.string(),
    props: z.record(z.unknown()).optional(),
  }),
  metadata: z.record(z.unknown()),
  params: z.array(z.string()).optional(),
});

const conditionSchema = z.object({
  field: z.string().min(1, "Field is required"),
  operator: z.string().min(1, "Operator is required"),
  value: z.string().optional(),
});


export const procedureSchema = z.object({
  name: z.string()
    .min(3, "Name must be at least 3 characters")
    .max(60, "Name cannot exceed 60 characters"),
  description: z.string()
    .min(3, "Description must be at least 3 characters")
    .max(128, "Description cannot exceed 128 characters"),
  category: z.string(),
  actions: z.array(actionSchema)
    .min(1, "At least one action is required")
    .refine(
      (actions) => {
        // Check for duplicate orders
        const orders = actions.map(action => action.order);
        const uniqueOrders = new Set(orders);
        return orders.length === uniqueOrders.size;
      },
      { message: "Action orders must be unique within a procedure" }
    )
});

export type ProcedureSchema = z.infer<typeof procedureSchema>;

export const procedureUpdateSchema = procedureSchema.partial();

export type ProcedureUpdateSchema = z.infer<typeof procedureUpdateSchema>;

export const procedureValidationSchema = z.object({
  isValid: z.boolean(),
  errors: z.array(z.object({
    path: z.array(z.string()),
    message: z.string(),
  })).optional(),
});

export type ProcedureValidationSchema = z.infer<typeof procedureValidationSchema>;

export const procedureExecutionSchema = z.object({
  success: z.boolean(),
  error: z.string().optional(),
  metadata: z.record(z.unknown()),
});

export type ProcedureExecutionSchema = z.infer<typeof procedureExecutionSchema>;

export const procedureHistorySchema = z.object({
  _id: z.string(),
  procedureId: z.string(),
  status: z.enum(["success", "error", "pending"]),
  error: z.string().optional(),
  metadata: z.record(z.unknown()),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export type ProcedureHistorySchema = z.infer<typeof procedureHistorySchema>;

export const procedureStatsSchema = z.object({
  total: z.number(),
  success: z.number(),
  error: z.number(),
  pending: z.number(),
  lastRun: z.string().optional(),
  averageRunTime: z.number().optional(),
  successRate: z.number().optional(),
});

export type ProcedureStatsSchema = z.infer<typeof procedureStatsSchema>;
