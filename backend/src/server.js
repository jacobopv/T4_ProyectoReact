import app from "./app.js";
import { env } from "./config/env.js";
import { prisma, testConnection } from "./config/db.js";

const start = async () => {
  try {
    await testConnection();
    const server = app.listen(env.port, () => {
      console.log(`🚀 Servidor escuchando en http://localhost:${env.port}`);
      console.log(`📚 Swagger en http://localhost:${env.port}/api/docs`);
    });

    // Cierre ordenado: libera las conexiones de la base de datos
    const shutdown = async () => {
      server.close();
      await prisma.$disconnect();
      process.exit(0);
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (error) {
    console.error("❌ No se pudo iniciar el servidor:", error.message);
    await prisma.$disconnect();
    process.exit(1);
  }
};

start();
