import bcrypt from "bcryptjs";
import { prisma } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";
import { toPublicUser } from "../auth/auth.service.js";

export const getProfile = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError("Usuario no encontrado", 404);
  return toPublicUser(user);
};

export const updateProfile = async (userId, data) => {
  const user = await prisma.user.update({ where: { id: userId }, data });
  return toPublicUser(user);
};

export const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new AppError("La contraseña actual es incorrecta", 400);
  }
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await bcrypt.hash(newPassword, 10) },
  });
};

// Borra la cuenta; ON DELETE CASCADE elimina categorías, movimientos y presupuestos
export const deleteAccount = async (userId) => {
  await prisma.user.delete({ where: { id: userId } });
};
