import { env } from "../config/env.js";

// Express reconoce un middleware de errores porque tiene 4 parámetros.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  if (statusCode >= 500) console.error(err);

  const hideMessage = statusCode >= 500 && env.nodeEnv === "production";

  res.status(statusCode).json({
    status: "error",
    message: hideMessage ? "Error interno del servidor" : err.message,
    ...(err.details && { details: err.details }),
    ...(env.nodeEnv === "development" &&
      statusCode >= 500 && { stack: err.stack }),
  });
};
