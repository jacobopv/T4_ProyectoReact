// Documentación OpenAPI del módulo de presupuestos (Integrante 3).

const secured = [{ bearerAuth: [] }];
const json = (ref) => ({ "application/json": { schema: { $ref: `#/components/schemas/${ref}` } } });

const budgetExample = {
  id: 1,
  categoryId: 3,
  category: { id: 3, name: "Alimentación", color: "#ef6c00", icon: "Restaurant" },
  year: 2026,
  month: 12,
  amount: 800000,
  spent: 860000,
  remaining: -60000,
  percentage: 107.5,
  status: "EXCEEDED",
};

export const budgetsSchemas = {
  Budget: {
    type: "object",
    properties: {
      id: { type: "integer" },
      categoryId: { type: "integer" },
      category: {
        type: "object",
        properties: { id: { type: "integer" }, name: { type: "string" }, color: { type: "string" }, icon: { type: "string", nullable: true } },
      },
      year: { type: "integer" },
      month: { type: "integer", minimum: 1, maximum: 12 },
      amount: { type: "number", description: "Límite de gasto del mes" },
      spent: { type: "number", description: "Gastado en la categoría ese mes" },
      remaining: { type: "number", description: "amount - spent (negativo si se superó)" },
      percentage: { type: "number", description: "Porcentaje usado del presupuesto" },
      status: { type: "string", enum: ["OK", "WARNING", "EXCEEDED"], description: "WARNING desde 80 %, EXCEEDED al superar el límite" },
    },
    example: budgetExample,
  },
  BudgetList: {
    type: "object",
    properties: {
      year: { type: "integer", example: 2026 },
      month: { type: "integer", example: 12 },
      totalBudgeted: { type: "number", example: 800000 },
      totalSpent: { type: "number", example: 860000 },
      exceededCount: { type: "integer", example: 1 },
      items: { type: "array", items: { $ref: "#/components/schemas/Budget" } },
    },
  },
  BudgetInput: {
    type: "object",
    required: ["categoryId", "year", "month", "amount"],
    properties: {
      categoryId: { type: "integer", example: 3 },
      year: { type: "integer", example: 2026 },
      month: { type: "integer", minimum: 1, maximum: 12, example: 12 },
      amount: { type: "number", exclusiveMinimum: 0, example: 800000 },
    },
  },
  BudgetUpdateInput: {
    type: "object",
    required: ["amount"],
    properties: { amount: { type: "number", exclusiveMinimum: 0, example: 900000 } },
  },
};

export const budgetsPaths = {
  "/budgets": {
    get: {
      tags: ["Presupuestos"],
      summary: "Presupuestos del mes con alertas",
      description:
        "Lista los límites de gasto del mes con lo **gastado**, lo **restante**, el **porcentaje** y un " +
        "`status` para las alertas visuales (OK, WARNING ≥ 80 %, EXCEEDED). Sin año/mes usa el mes actual.",
      security: secured,
      parameters: [
        { name: "year", in: "query", schema: { type: "integer", example: 2026 } },
        { name: "month", in: "query", schema: { type: "integer", minimum: 1, maximum: 12, example: 12 } },
      ],
      responses: {
        200: { description: "Presupuestos del mes", content: json("BudgetList") },
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
      },
    },
    post: {
      tags: ["Presupuestos"],
      summary: "Asignar presupuesto a una categoría",
      description: "Crea el límite de gasto mensual de una categoría de **gasto**. Uno por categoría y mes (409 si ya existe).",
      security: secured,
      requestBody: { required: true, content: json("BudgetInput") },
      responses: {
        201: { description: "Presupuesto creado", content: json("Budget") },
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        404: { $ref: "#/components/responses/NotFound" },
        409: { $ref: "#/components/responses/Conflict" },
      },
    },
  },
  "/budgets/{id}": {
    parameters: [{ $ref: "#/components/parameters/IdParam" }],
    get: {
      tags: ["Presupuestos"],
      summary: "Ver un presupuesto",
      description: "Devuelve un presupuesto con lo gastado y su estado.",
      security: secured,
      responses: {
        200: { description: "Presupuesto", content: json("Budget") },
        401: { $ref: "#/components/responses/Unauthorized" },
        404: { $ref: "#/components/responses/NotFound" },
      },
    },
    put: {
      tags: ["Presupuestos"],
      summary: "Cambiar el monto de un presupuesto",
      description: "Actualiza el límite de gasto (debe ser mayor que 0).",
      security: secured,
      requestBody: { required: true, content: json("BudgetUpdateInput") },
      responses: {
        200: { description: "Presupuesto actualizado", content: json("Budget") },
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        404: { $ref: "#/components/responses/NotFound" },
      },
    },
    delete: {
      tags: ["Presupuestos"],
      summary: "Eliminar un presupuesto",
      description: "Elimina el límite de gasto (no borra movimientos).",
      security: secured,
      responses: {
        204: { description: "Presupuesto eliminado" },
        401: { $ref: "#/components/responses/Unauthorized" },
        404: { $ref: "#/components/responses/NotFound" },
      },
    },
  },
};
