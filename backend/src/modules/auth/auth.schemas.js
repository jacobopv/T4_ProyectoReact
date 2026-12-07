import { z } from "zod";

// Moneda ISO 4217 de 3 letras (COP, USD, EUR...)
export const currencySchema = z
  .string()
  .trim()
  .length(3, "La moneda debe tener 3 letras (ej. COP, USD)")
  .transform((value) => value.toUpperCase());

export const passwordSchema = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .max(72, "La contraseña no puede superar 72 caracteres")
  .regex(/[A-Za-z]/, "La contraseña debe tener al menos una letra")
  .regex(/\d/, "La contraseña debe tener al menos un número");

const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Correo electrónico inválido").max(150));

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: emailSchema,
  password: passwordSchema,
  currency: currencySchema.optional(),
  monthlyBudget: z.coerce.number().min(0).max(1_000_000_000_000).optional(),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "La contraseña es obligatoria"),
});
