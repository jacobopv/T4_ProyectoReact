import { z } from "zod";
import { AppError } from "../utils/AppError.js";

// Mensajes de validación en español
z.config(z.locales.es());

// Uso: router.post("/", validate({ body: schema, query: schema, params: schema }), handler)
// Los datos ya validados (y convertidos) quedan en req.validated.body / .query / .params
export const validate = (schemas) => (req, res, next) => {
  const validated = {};
  const details = [];

  for (const source of ["params", "query", "body"]) {
    if (!schemas[source]) continue;
    const result = schemas[source].safeParse(req[source] ?? {});
    if (result.success) {
      validated[source] = result.data;
    } else {
      for (const issue of result.error.issues) {
        details.push({
          field: [source, ...issue.path].join("."),
          message: issue.message,
        });
      }
    }
  }

  if (details.length) {
    return next(new AppError("Datos inválidos", 400, details));
  }

  req.validated = validated;
  next();
};

// Esquema reutilizable para rutas con ":id"
export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});
