import { PrismaClient } from "@prisma/client";
import { env } from "./env.js";

// Una sola instancia de Prisma para toda la app (reutiliza el pool de conexiones).
export const prisma = new PrismaClient({
  log: env.nodeEnv === "development" ? ["warn", "error"] : ["error"],
});

export const testConnection = async () => {
  if (!env.databaseUrl) {
    throw new Error("Falta la variable DATABASE_URL en el archivo .env");
  }
  const [{ now }] = await prisma.$queryRaw`SELECT NOW() AS now`;
  console.log(
    `✅ Conectado a PostgreSQL con Prisma (hora del servidor: ${now.toISOString()})`,
  );
};
