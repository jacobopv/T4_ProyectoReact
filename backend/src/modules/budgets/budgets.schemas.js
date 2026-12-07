import { z } from "zod";

const yearSchema = z.coerce.number().int().min(2000).max(2100);
const monthSchema = z.coerce.number().int().min(1).max(12);
const amountSchema = z.coerce.number().positive().max(1_000_000_000_000);

export const createBudgetSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  year: yearSchema,
  month: monthSchema,
  amount: amountSchema,
});

export const updateBudgetSchema = z.object({
  amount: amountSchema,
});

// Si no se envía año/mes se usa el mes actual
export const budgetPeriodQuerySchema = z.object({
  year: yearSchema.optional(),
  month: monthSchema.optional(),
});