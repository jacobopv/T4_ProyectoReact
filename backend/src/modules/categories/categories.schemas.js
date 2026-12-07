import { z } from "zod";

export const transactionTypeSchema = z.enum(["INCOME", "EXPENSE"]);

export const categorySchema = z.object({
  name: z.string().trim().min(1, "El nombre es obligatorio").max(60),
  type: transactionTypeSchema,
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "El color debe tener formato #RRGGBB")
    .optional(),
  icon: z.string().trim().max(40).nullable().optional(),
});

export const listCategoriesQuerySchema = z.object({
  type: transactionTypeSchema.optional(),
});