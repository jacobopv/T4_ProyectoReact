import { prisma } from "../../config/db.js";
import { AppError } from "../../utils/AppError.js";
import { monthRange, toNumber } from "../../utils/format.js";

const WARNING_PERCENT = 80;

const currentPeriod = () => {
  const now = new Date();
  return { year: now.getUTCFullYear(), month: now.getUTCMonth() + 1 };
};

// Estado para las alertas visuales del frontend
export const budgetStatus = (spent, amount) => {
  if (spent > amount) return "EXCEEDED";
  if (amount > 0 && (spent / amount) * 100 >= WARNING_PERCENT) return "WARNING";
  return "OK";
};

// Suma de gastos por categoría en un mes: { [categoryId]: total }
const spentByCategory = async (userId, year, month, categoryIds) => {
  const { start, end } = monthRange(year, month);
  const rows = await prisma.transaction.groupBy({
    by: ["categoryId"],
    where: { userId, type: "EXPENSE", categoryId: { in: categoryIds }, date: { gte: start, lt: end } },
    _sum: { amount: true },
  });
  return Object.fromEntries(rows.map((r) => [r.categoryId, toNumber(r._sum.amount) ?? 0]));
};

const toBudget = (budget, spent = 0) => {
  const amount = toNumber(budget.amount);
  return {
    id: budget.id,
    categoryId: budget.categoryId,
    category: budget.category
      ? { id: budget.category.id, name: budget.category.name, color: budget.category.color, icon: budget.category.icon }
      : undefined,
    year: budget.year,
    month: budget.month,
    amount,
    spent,
    remaining: Math.round((amount - spent) * 100) / 100,
    percentage: amount > 0 ? Math.round((spent / amount) * 1000) / 10 : 0,
    status: budgetStatus(spent, amount),
  };
};

const withSpent = async (userId, budget) => {
  const spent = await spentByCategory(userId, budget.year, budget.month, [budget.categoryId]);
  return toBudget(budget, spent[budget.categoryId] ?? 0);
};

const findOwnBudget = async (userId, id) => {
  const budget = await prisma.budget.findFirst({ where: { id, userId }, include: { category: true } });
  if (!budget) throw new AppError("Presupuesto no encontrado", 404);
  return budget;
};

export const list = async (userId, query) => {
  const { year, month } = { ...currentPeriod(), ...query };
  const budgets = await prisma.budget.findMany({
    where: { userId, year, month },
    include: { category: true },
    orderBy: { category: { name: "asc" } },
  });
  const spent = await spentByCategory(userId, year, month, budgets.map((b) => b.categoryId));
  const items = budgets.map((b) => toBudget(b, spent[b.categoryId] ?? 0));

  return {
    year,
    month,
    totalBudgeted: Math.round(items.reduce((acc, b) => acc + b.amount, 0) * 100) / 100,
    totalSpent: Math.round(items.reduce((acc, b) => acc + b.spent, 0) * 100) / 100,
    exceededCount: items.filter((b) => b.status === "EXCEEDED").length,
    items,
  };
};

export const getById = async (userId, id) => withSpent(userId, await findOwnBudget(userId, id));

export const create = async (userId, { categoryId, year, month, amount }) => {
  const category = await prisma.category.findFirst({ where: { id: categoryId, userId } });
  if (!category) throw new AppError("Categoría no encontrada", 404);
  if (category.type !== "EXPENSE") {
    throw new AppError("Solo se puede asignar presupuesto a categorías de gasto (EXPENSE)", 400);
  }

  const exists = await prisma.budget.findUnique({ where: { categoryId_year_month: { categoryId, year, month } } });
  if (exists) throw new AppError("Ya existe un presupuesto para esa categoría en ese mes", 409);

  const budget = await prisma.budget.create({
    data: { userId, categoryId, year, month, amount },
    include: { category: true },
  });
  return withSpent(userId, budget);
};

export const update = async (userId, id, { amount }) => {
  await findOwnBudget(userId, id);
  const budget = await prisma.budget.update({ where: { id }, data: { amount }, include: { category: true } });
  return withSpent(userId, budget);
};

export const remove = async (userId, id) => {
  await findOwnBudget(userId, id);
  await prisma.budget.delete({ where: { id } });
};