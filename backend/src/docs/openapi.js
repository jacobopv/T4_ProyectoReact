// Especificación OpenAPI 3 completa: une las piezas de cada módulo (Integrante 1, paso 3).
import { components } from "./components.js";
import { authPaths, authSchemas } from "../modules/auth/auth.docs.js";
import { usersPaths, usersSchemas } from "../modules/users/users.docs.js";
import { categoriesPaths, categoriesSchemas } from "../modules/categories/categories.docs.js";
import { budgetsPaths, budgetsSchemas } from "../modules/budgets/budgets.docs.js";
import { transactionsPaths, transactionsSchemas } from "../modules/transactions/transactions.docs.js";

const healthPaths = {
  "/health": {
    get: {
      tags: ["Sistema"],
      summary: "Estado del servidor",
      description: "Devuelve `ok` si la API está arriba. Lo usa Render como healthcheck.",
      responses: { 200: { description: "Servidor activo" } },
    },
  },
  "/health/db": {
    get: {
      tags: ["Sistema"],
      summary: "Estado de la base de datos",
      description: "Hace una consulta a PostgreSQL y devuelve la hora del servidor de base de datos.",
      responses: { 200: { description: "Base de datos conectada" }, 500: { description: "Sin conexión a la BD" } },
    },
  },
};

export const buildOpenApiSpec = (serverUrl = "/api") => ({
  openapi: "3.0.3",
  info: {
    title: "API Finanzas Personales",
    version: "0.2.0",
    description:
      "API REST para administrar ingresos, gastos, categorías y presupuestos mensuales.\n\n" +
      "**Cómo probar:** 1) `POST /auth/register` o `POST /auth/login` → 2) copie el `token` → " +
      "3) pulse **Authorize** y péguelo → 4) pruebe las rutas protegidas (candado).",
  },
  servers: [{ url: serverUrl, description: "Servidor actual" }],
  tags: [
    { name: "Autenticación", description: "Registro e inicio de sesión (JWT)" },
    { name: "Usuarios", description: "Perfil, moneda y presupuesto base" },
    { name: "Categorías", description: "Categorías personalizadas de ingresos y gastos" },
    { name: "Transacciones", description: "Ingresos y gastos con filtros y resumen mensual" },
    { name: "Presupuestos", description: "Límites de gasto mensual por categoría y alertas" },
    { name: "Sistema", description: "Estado del servicio" },
  ],
  components: {
    ...components,
    schemas: {
      ...components.schemas,
      ...authSchemas,
      ...usersSchemas,
      ...categoriesSchemas,
      ...budgetsSchemas,
      ...transactionsSchemas,
    },
  },
  paths: {
    ...authPaths,
    ...usersPaths,
    ...categoriesPaths,
    ...transactionsPaths,
    ...budgetsPaths,
    ...healthPaths,
  },
});
