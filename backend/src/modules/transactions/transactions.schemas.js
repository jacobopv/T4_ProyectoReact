import { z } from "zod";

const transactionType = z.enum(["INCOME", "EXPENSE"]);
const dateSchema = z.iso.date("La fecha debe tener formato AAAA-MM-DD");

export const transactionSchema = z.object({
  categoryId: z.coerce.number().int().positive(),
  amount: z.coerce.number().positive().max(1_000_000_000_000),
  date: dateSchema,
  description: z.string().trim().max(255).nullable().optional(),
  // Opcional: si no se envía se toma el tipo de la categoría
  type: transactionType.optional(),
});

export const listTransactionsQuerySchema = z
  .object({
    from: dateSchema.optional(),
    to: dateSchema.optional(),
    type: transactionType.optional(),
    categoryId: z.coerce.number().int().positive().optional(),
    q: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    sortBy: z.enum(["date", "amount", "createdAt"]).default("date"),
    order: z.enum(["asc", "desc"]).default("desc"),
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: "La fecha 'from' no puede ser posterior a 'to'",
    path: ["from"],
  });

export const summaryQuerySchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100).optional(),
  month: z.coerce.number().int().min(1).max(12).optional(),
});