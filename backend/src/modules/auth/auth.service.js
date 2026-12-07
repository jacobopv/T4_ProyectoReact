import bcrypt from "bcryptjs";
import { prisma } from "../../config/db.js";
import { DEFAULT_CATEGORIES } from "../../config/defaultCategories.js";
import { AppError } from "../../utils/AppError.js";
import { toNumber } from "../../utils/format.js";
import { signToken } from "../../utils/jwt.js";

const SALT_ROUNDS = 10;

// Nunca se devuelve el hash de la contraseña
export const toPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  currency: user.currency,
  monthlyBudget: toNumber(user.monthlyBudget),
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const register = async ({ name, email, password, currency, monthlyBudget }) => {
  const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) throw new AppError("El correo ya está registrado", 409);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: await bcrypt.hash(password, SALT_ROUNDS),
      ...(currency && { currency }),
      ...(monthlyBudget !== undefined && { monthlyBudget }),
      // Categorías iniciales en la misma operación (todo o nada)
      categories: { create: DEFAULT_CATEGORIES },
    },
  });

  return { user: toPublicUser(user), token: signToken(user.id) };
};

export const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  // Mismo mensaje para correo o contraseña incorrectos: no revela qué correos existen
  const valid = user && (await bcrypt.compare(password, user.passwordHash));
  if (!valid) throw new AppError("Correo o contraseña incorrectos", 401);

  return { user: toPublicUser(user), token: signToken(user.id) };
};
