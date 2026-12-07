// Documentación OpenAPI del módulo de transacciones (Integrante 4).

const secured = [{ bearerAuth: [] }];
const json = (ref) => ({ "application/json": { schema: { $ref: `#/components/schemas/${ref}` } } });

const transactionExample = {
  id: 15,
  type: "EXPENSE",
  amount: 45000,
  description: "Mercado de la semana",
  date: "2026-12-02",
  categoryId: 3,
  category: { id: 3, name: "Alimentación", color: "#ef6c00", icon: "Restaurant", type: "EXPENSE" },
  createdAt: "2026-12-03T15:20:41.000Z",
  updatedAt: "2026-12-03T15:20:41.000Z",
};

export const transactionsSchemas = {
  Transaction: {
    type: "object",
    properties: {
      id: { type: "integer" },
      type: { $ref: "#/components/schemas/TransactionType" },
      amount: { type: "number" },
      description: { type: "string", nullable: true },
      date: { type: "string", format: "date" },
      categoryId: { type: "integer" },
      category: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          color: { type: "string" },
          icon: { type: "string", nullable: true },
          type: { $ref: "#/components/schemas/TransactionType" },
        },
      },
      createdAt: { type: "string", format: "date-time" },
      updatedAt: { type: "string", format: "date-time" },
    },
    example: transactionExample,
  },
  TransactionInput: {
    type: "object",
    required: ["categoryId", "amount", "date"],
    properties: {
      categoryId: { type: "integer", example: 3 },
      amount: { type: "number", exclusiveMinimum: 0, example: 45000 },
      date: { type: "string", format: "date", example: "2026-12-02" },
      description: { type: "string", maxLength: 255, nullable: true, example: "Mercado de la semana" },
      type: {
        $ref: "#/components/schemas/TransactionType",
        description: "Opcional: se toma de la categoría. Si se envía debe coincidir con ella.",
      },
    },
  },
  TransactionPage: {
    type: "object",
    properties: {
      data: { type: "array", items: { $ref: "#/components/schemas/Transaction" } },
      pagination: {
        type: "object",
        properties: {
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 20 },
          total: { type: "integer", example: 57 },
          totalPages: { type: "integer", example: 3 },
        },
      },
    },
  },
  MonthlySummary: {
    type: "object",
    example: {
      year: 2026,
      month: 12,
      currency: "COP",
      income: 4500000,
      expense: 1250000,
      balance: 3250000,
      transactionCount: 18,
      monthlyBudget: 2500000,
      budgetUsedPercentage: 50,
      byCategory: [
        { categoryId: 1, name: "Salario", color: "#2e7d32", icon: "Work", type: "INCOME", total: 4500000, percentage: 100 },
        { categoryId: 3, name: "Alimentación", color: "#ef6c00", icon: "Restaurant", type: "EXPENSE", total: 860000, percentage: 68.8 },
      ],
    },
    properties: {
      year: { type: "integer" },
      month: { type: "integer" },
      currency: { type: "string" },
      income: { type: "number" },
      expense: { type: "number" },
      balance: { type: "number", description: "income - expense" },
      transactionCount: { type: "integer" },
      monthlyBudget: { type: "number", description: "Presupuesto base del perfil" },
      budgetUsedPercentage: { type: "number", nullable: true },
      byCategory: {
        type: "array",
        items: {
          type: "object",
          properties: {
            categoryId: { type: "integer" },
            name: { type: "string" },
            color: { type: "string" },
            icon: { type: "string", nullable: true },
            type: { $ref: "#/components/schemas/TransactionType" },
            total: { type: "number" },
            percentage: { type: "number", description: "% sobre el total de su tipo" },
          },
        },
      },
    },
  },
};

const dateParam = (name, description) => ({ name, in: "query", schema: { type: "string", format: "date" }, description });

export const transactionsPaths = {
  "/transactions": {
    get: {
      tags: ["Transacciones"],
      summary: "Listar movimientos con filtros",
      description:
        "Lista paginada de ingresos y gastos del usuario. Filtros combinables: rango de fechas, tipo, " +
        "categoría y búsqueda de texto (en la descripción o el nombre de la categoría).",
      security: secured,
      parameters: [
        dateParam("from", "Desde (incluida), AAAA-MM-DD"),
        dateParam("to", "Hasta (incluida), AAAA-MM-DD"),
        { name: "type", in: "query", schema: { $ref: "#/components/schemas/TransactionType" } },
        { name: "categoryId", in: "query", schema: { type: "integer" } },
        { name: "q", in: "query", schema: { type: "string" }, description: "Texto a buscar" },
        { name: "page", in: "query", schema: { type: "integer", default: 1, minimum: 1 } },
        { name: "limit", in: "query", schema: { type: "integer", default: 20, minimum: 1, maximum: 100 } },
        { name: "sortBy", in: "query", schema: { type: "string", enum: ["date", "amount", "createdAt"], default: "date" } },
        { name: "order", in: "query", schema: { type: "string", enum: ["asc", "desc"], default: "desc" } },
      ],
      responses: {
        200: { description: "Página de movimientos", content: json("TransactionPage") },
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
      },
    },
    post: {
      tags: ["Transacciones"],
      summary: "Registrar un movimiento",
      description: "Crea un ingreso o gasto. El tipo se toma de la categoría (si se envía `type` debe coincidir).",
      security: secured,
      requestBody: { required: true, content: json("TransactionInput") },
      responses: {
        201: { description: "Movimiento creado", content: json("Transaction") },
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        404: { $ref: "#/components/responses/NotFound" },
      },
    },
  },
  "/transactions/summary": {
    get: {
      tags: ["Transacciones"],
      summary: "Resumen mensual (dashboard)",
      description:
        "Totales del mes: ingresos, gastos, balance, uso del presupuesto base y totales por categoría " +
        "(para las tarjetas KPI y los gráficos). Sin año/mes usa el mes actual.",
      security: secured,
      parameters: [
        { name: "year", in: "query", schema: { type: "integer", example: 2026 } },
        { name: "month", in: "query", schema: { type: "integer", minimum: 1, maximum: 12, example: 12 } },
      ],
      responses: {
        200: { description: "Resumen del mes", content: json("MonthlySummary") },
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
      },
    },
  },
  "/transactions/{id}": {
    parameters: [{ $ref: "#/components/parameters/IdParam" }],
    get: {
      tags: ["Transacciones"],
      summary: "Ver un movimiento",
      description: "Devuelve un movimiento del usuario con su categoría.",
      security: secured,
      responses: {
        200: { description: "Movimiento", content: json("Transaction") },
        401: { $ref: "#/components/responses/Unauthorized" },
        404: { $ref: "#/components/responses/NotFound" },
      },
    },
    put: {
      tags: ["Transacciones"],
      summary: "Editar un movimiento",
      description: "Reemplaza categoría, monto, fecha y descripción del movimiento.",
      security: secured,
      requestBody: { required: true, content: json("TransactionInput") },
      responses: {
        200: { description: "Movimiento actualizado", content: json("Transaction") },
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        404: { $ref: "#/components/responses/NotFound" },
      },
    },
    delete: {
      tags: ["Transacciones"],
      summary: "Eliminar un movimiento",
      description: "Borra el movimiento definitivamente.",
      security: secured,
      responses: {
        204: { description: "Movimiento eliminado" },
        401: { $ref: "#/components/responses/Unauthorized" },
        404: { $ref: "#/components/responses/NotFound" },
      },
    },
  },
};
