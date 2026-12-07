import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { prisma } from "../../src/config/db.js";
import { signToken } from "../../src/utils/jwt.js";

// Correo único por ejecución: las pruebas no chocan con datos reales ni entre sí.
export const uniqueEmail = () => `test_${randomUUID()}@pruebas.local`;

// Crea un usuario directo en la BD y devuelve { user, token, auth } listo para supertest.
export const createTestUser = async (overrides = {}) => {
  const user = await prisma.user.create({
    data: {
      name: "Usuario de Prueba",
      email: uniqueEmail(),
      passwordHash: await bcrypt.hash("Secreta123", 4),
      ...overrides,
    },
  });
  const token = signToken(user.id);
  return { user, token, auth: { Authorization: `Bearer ${token}` } };
};

// Borra los usuarios de prueba; ON DELETE CASCADE elimina sus categorías, movimientos y presupuestos.
export const deleteTestUsers = async (...users) => {
  const ids = users.filter(Boolean).map((u) => u.id);
  if (ids.length) await prisma.user.deleteMany({ where: { id: { in: ids } } });
};

export const createCategory = (userId, data = {}) =>
  prisma.category.create({ data: { userId, name: `Cat ${randomUUID().slice(0, 8)}`, type: "EXPENSE", ...data } });

export { prisma };