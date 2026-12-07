import "dotenv/config";

const nodeEnv = process.env.NODE_ENV || "development";

// En producción el secreto es obligatorio; en desarrollo/pruebas se usa uno de respaldo.
const jwtSecret =
  process.env.JWT_SECRET ||
  (nodeEnv === "production" ? undefined : "dev-secret-solo-para-desarrollo");
if (!jwtSecret) {
  throw new Error("Falta la variable JWT_SECRET en el entorno");
}

export const env = {
  nodeEnv,
  port: Number(process.env.PORT) || 3000,
  // Varios orígenes separados por coma: "http://localhost:5173,https://mi-app.vercel.app"
  frontendUrls: (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean),
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
};
