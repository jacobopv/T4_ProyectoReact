import { z } from "zod";
import { currencySchema, passwordSchema } from "../auth/auth.schemas.js";

// PATCH /api/users/me: todos los campos son opcionales, pero debe venir al menos uno
export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    currency: currencySchema.optional(),
    monthlyBudget: z.coerce.number().min(0).max(1_000_000_000_000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: "Envíe al menos un campo para actualizar" });

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "La contraseña actual es obligatoria"),
  newPassword: passwordSchema,
});
