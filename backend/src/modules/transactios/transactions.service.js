import { prisma } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";
import { monthRange, parseDate, toDateString, toNumber } from "../../utils/format.js";

const categorySelect = { select: { id: true, name: true, color: true, icon: true, type: true } };

const toTransaction = (t) => ({
  id: t.id,
  type: t.type,
  amount: toNumber(t.amount),
  description: t.description,
  date: toDateString(t.date),
  categoryId: t.categoryId,
  category: t.category,
  createdAt: t.createdAt,
  updatedAt: t.updatedAt,
});

const round2 = (n) => Math.round(n * 100) / 100;

// La categoría debe ser del usuario y su tipo debe coincidir con el del movimiento
const resolveCategory = async (userId, { categoryId, type }) => {
  const category = await prisma.category.findFirst({ where: { id: categoryId, userId } });
  if (!category) throw new AppError("Categoría no encontrada", 404);
  if (type && type !== category.type) {
    throw new AppError(`El tipo ${type} no coincide con la categoría "${category.name}" (${category.type})`, 400);
  }
  return category;
};

const findOwnTransaction = async (userId, id) => {
  const transaction = await prisma.transaction.findFirst({ where: { id, userId }, include: { category: categorySelect } });
  if (!transaction) throw new AppError("Transacción no encontrada", 404);
  return transaction;
};

const buildData = (category, { amount, date, description }) => ({
  categoryId: category.id,
  type: category.type,
  amount,
  date: parseDate(date),
  description: description || null,
});

export const list = async (userId, { from, to, type, categoryId, q, page, limit, sortBy, order }) => {
  const where = {
    userId,
    ...(type && { type }),
    ...(categoryId && { categoryId }),
    ...((from || to) && { date: { ...(from && { gte: parseDate(from) }), ...(to && { lte: parseDate(to) }) } }),
    // Búsqueda por texto en la descripción o en el nombre de la categoría (sin distinguir mayúsculas)
    ...(q && {
      OR: [
        { description: { contains: q, mode: "insensitive" } },
        { category: { name: { contains: q, mode: "insensitive" } } },
      ],
    }),
  };

  const [total, rows] = await prisma.$transaction([
    prisma.transaction.count({ where }),
    prisma.transaction.findMany({
      where,
      include: { category: categorySelect },
      orderBy: [{ [sortBy]: order }, { id: order }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    data: rows.map(toTransaction),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

export const getById = async (userId, id) => toTransaction(await findOwnTransaction(userId, id));

export const create = async (userId, input) => {
  const category = await resolveCategory(userId, input);
  const transaction = await prisma.transaction.create({
    data: { userId, ...buildData(category, input) },
    include: { category: categorySelect },
  });
  return toTransaction(transaction);
};

export const update = async (userId, id, input) => {
  await findOwnTransaction(userId, id);
  const category = await resolveCategory(userId, input);
  const transaction = await prisma.transaction.update({
    where: { id },
    data: buildData(category, input),
    include: { category: categorySelect },
  });
  return toTransaction(transaction);
};

export const remove = async (userId, id) => {
  await findOwnTransaction(userId, id);
  await prisma.transaction.delete({ where: { id } });
};

// Resumen del mes para el dashboard: ingresos, gastos, balance y totales por categoría
export const summary = async (userId, query) => {
  const now = new Date();
  const year = query.year ?? now.getUTCFullYear();
  const month = query.month ?? now.getUTCMonth() + 1;
  const { start, end } = monthRange(year, month);
  const where = { userId, date: { gte: start, lt: end } };

  const [user, byType, byCategory] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { currency: true, monthlyBudget: true } }),
    prisma.transaction.groupBy({ by: ["type"], where, _sum: { amount: true }, _count: { _all: true } }),
    prisma.transaction.groupBy({ by: ["categoryId"], where, _sum: { amount: true } }),
  ]);

  const totalOf = (type) => toNumber(byType.find((r) => r.type === type)?._sum.amount) ?? 0;
  const income = totalOf("INCOME");
  const expense = totalOf("EXPENSE");

  const categories = await prisma.category.findMany({
    where: { id: { in: byCategory.map((r) => r.categoryId) } },
    select: { id: true, name: true, color: true, icon: true, type: true },
  });
  const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]));

  const categoriesSummary = byCategory
    .map((r) => {
      const category = categoryById[r.categoryId];
      const total = toNumber(r._sum.amount);
      const base = category.type === "INCOME" ? income : expense;
      return {
        categoryId: r.categoryId,
        name: category.name,
        color: category.color,
        icon: category.icon,
        type: category.type,
        total,
        percentage: base > 0 ? Math.round((total / base) * 1000) / 10 : 0,
      };
    })
    .sort((a, b) => b.total - a.total);

  const monthlyBudget = toNumber(user.monthlyBudget);

  return {
    year,
    month,
    currency: user.currency,
    income,
    expense,
    balance: round2(income - expense),
    transactionCount: byType.reduce((acc, r) => acc + r._count._all, 0),
    monthlyBudget,
    budgetUsedPercentage: monthlyBudget > 0 ? Math.round((expense / monthlyBudget) * 1000) / 10 : null,
    byCategory: categoriesSummary,
  };
};