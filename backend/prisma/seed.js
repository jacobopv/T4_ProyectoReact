// Datos de demostración: npm run db:seed
// Crea (o recrea) el usuario demo@finanzas.app / Demo12345 con movimientos y presupuestos del mes actual.
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { DEFAULT_CATEGORIES } from "../src/config/defaultCategories.js";

const prisma = new PrismaClient();
const DEMO_EMAIL = "demo@finanzas.app";

const now = new Date();
const year = now.getUTCFullYear();
const month = now.getUTCMonth() + 1;
const day = (d) => new Date(Date.UTC(year, month - 1, d));

async function main() {
  await prisma.user.deleteMany({ where: { email: DEMO_EMAIL } }); // cascada: borra sus datos

  const user = await prisma.user.create({
    data: {
      name: "Usuario Demo",
      email: DEMO_EMAIL,
      passwordHash: await bcrypt.hash("Demo12345", 10),
      currency: "COP",
      monthlyBudget: 2500000,
      categories: { create: DEFAULT_CATEGORIES },
    },
    include: { categories: true },
  });
  const cat = Object.fromEntries(user.categories.map((c) => [c.name, c]));

  const movements = [
    ["Salario", 4500000, 1, "Pago de nómina"],
    ["Otros ingresos", 350000, 12, "Venta de bicicleta"],
    ["Vivienda", 1200000, 2, "Arriendo"],
    ["Alimentación", 320000, 3, "Mercado del mes"],
    ["Alimentación", 85000, 9, "Restaurante"],
    ["Alimentación", 140000, 16, "Mercado quincenal"],
    ["Transporte", 120000, 4, "Recarga tarjeta"],
    ["Transporte", 45000, 18, "Taxi"],
    ["Entretenimiento", 60000, 7, "Cine"],
    ["Entretenimiento", 38000, 14, "Suscripción streaming"],
    ["Salud", 95000, 11, "Farmacia"],
  ];
  await prisma.transaction.createMany({
    data: movements.map(([name, amount, d, description]) => ({
      userId: user.id,
      categoryId: cat[name].id,
      type: cat[name].type,
      amount,
      date: day(Math.min(d, 28)),
      description,
    })),
  });

  await prisma.budget.createMany({
    data: [
      ["Alimentación", 500000],
      ["Transporte", 200000],
      ["Entretenimiento", 80000],
    ].map(([name, amount]) => ({
      userId: user.id,
      categoryId: cat[name].id,
      year,
      month,
      amount,
    })),
  });

  console.log(
    `✅ Seed listo: ${DEMO_EMAIL} / Demo12345 (${movements.length} movimientos en ${year}-${month})`,
  );
}

main()
  .catch((error) => {
    console.error("❌ Error en el seed:", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
