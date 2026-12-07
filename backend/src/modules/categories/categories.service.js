import { prisma } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";

const toCategory = ({ _count, ...category }) => ({
  ...category,
  ...(_count && { transactionCount: _count.transactions }),
});

// Busca una categoría del usuario; si no existe o es de otro usuario -> 404
export const findOwnCategory = async (userId, id) => {
  const category = await prisma.category.findFirst({ where: { id, userId } });
  if (!category) throw new AppError("Categoría no encontrada", 404);
  return category;
};

export const list = async (userId, { type }) => {
  const categories = await prisma.category.findMany({
    where: { userId, ...(type && { type }) },
    orderBy: [{ type: "asc" }, { name: "asc" }],
    include: { _count: { select: { transactions: true } } },
  });
  return categories.map(toCategory);
};

export const getById = async (userId, id) => toCategory(await findOwnCategory(userId, id));

export const create = async (userId, data) => {
  return toCategory(await prisma.category.create({ data: { ...data, userId } }));
};

export const update = async (userId, id, data) => {
  const current = await findOwnCategory(userId, id);

  // Cambiar el tipo dejaría movimientos inconsistentes (un gasto en una categoría de ingresos)
  if (data.type !== current.type) {
    const used = await prisma.transaction.count({ where: { categoryId: id } });
    if (used > 0) {
      throw new AppError("No se puede cambiar el tipo: la categoría ya tiene movimientos", 409);
    }
  }

  return toCategory(await prisma.category.update({ where: { id }, data }));
};

export const remove = async (userId, id) => {
  await findOwnCategory(userId, id);
  const used = await prisma.transaction.count({ where: { categoryId: id } });
  if (used > 0) {
    throw new AppError(`No se puede eliminar: la categoría tiene ${used} movimiento(s)`, 409);
  }
  await prisma.category.delete({ where: { id } });
};