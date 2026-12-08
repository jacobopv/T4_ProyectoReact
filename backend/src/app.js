import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env.js";
import routes from "./routes/index.js";
import { buildOpenApiSpec } from "./docs/openapi.js";
import { notFound } from "./middlewares/notFound.js";
import { errorHandler } from "./middlewares/errorHandler.js";

const app = express();
const openApiSpec = buildOpenApiSpec();

// En Render la app corre detrás de un proxy (HTTPS): así Express lee bien la IP y el protocolo reales
if (env.nodeEnv === "production") app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({ origin: env.frontendUrls }));
app.use(express.json({ limit: "100kb" }));
// Registro de peticiones: con colores en desarrollo, formato estándar en producción (logs de Render)
if (env.nodeEnv !== "test") app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

// Documentación interactiva: /api/docs (Swagger UI) y /api/docs.json (especificación)
app.get("/api/docs.json", (req, res) => res.json(openApiSpec));
app.use(
  "/api/docs",
  swaggerUi.serve,
  swaggerUi.setup(openApiSpec, {
    customSiteTitle: "API Finanzas Personales",
    swaggerOptions: { persistAuthorization: true },
  }),
);

app.get("/", (req, res) => res.json({ message: "API Finanzas Personales. Documentación en /api/docs" }));

app.use("/api", routes);

// Siempre al final: primero 404, luego el manejador de errores
app.use(notFound);
app.use(errorHandler);

export default app;
