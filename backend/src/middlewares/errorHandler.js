import { Prisma } from "@prisma/client";
import { env } from "../config/env.js";

// Traduce errores conocidos (Prisma, JSON mal formado) a códigos HTTP claros.
const normalizeError = (err) => {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002":
        return {
          statusCode: 409,
          message: "Ya existe un registro con esos datos",
        };
      case "P2003":
        return {
          statusCode: 409,
          message: "La operación viola una relación con otro registro",
        };
      case "P2025":
        return { statusCode: 404, message: "Registro no encontrado" };
      default:
        return { statusCode: 500, message: err.message };
    }
  }
  if (err.type === "entity.parse.failed") {
    return {
      statusCode: 400,
      message: "El cuerpo de la petición no es un JSON válido",
    };
  }
  if (err.type === "entity.too.large") {
    return {
      statusCode: 413,
      message: "El cuerpo de la petición es demasiado grande",
    };
  }
  return {
    statusCode: err.statusCode || err.status || 500,
    message: err.message,
    details: err.details,
  };
};

// Express reconoce un middleware de errores porque tiene 4 parámetros.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  const { statusCode, message, details } = normalizeError(err);

  if (statusCode >= 500 && env.nodeEnv !== "test") console.error(err);

  const hideMessage = statusCode >= 500 && env.nodeEnv === "production";

  res.status(statusCode).json({
    status: "error",
    message: hideMessage ? "Error interno del servidor" : message,
    ...(details && { details }),
    ...(env.nodeEnv === "development" &&
      statusCode >= 500 && { stack: err.stack }),
  });
};
