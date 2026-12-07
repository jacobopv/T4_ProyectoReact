import express from "express";
import { errorHandler } from "../../src/middlewares/errorHandler.js";
import { notFound } from "../../src/middlewares/notFound.js";

// Crea una app mínima con un solo router, para probar un módulo sin depender de los demás.
export const buildTestApp = (path, router) => {
  const app = express();
  app.use(express.json());
  app.use(path, router);
  app.use(notFound);
  app.use(errorHandler);
  return app;
};
