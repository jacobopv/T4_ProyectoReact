// Piezas reutilizables de la documentación OpenAPI (Integrante 1).
// Cada módulo las referencia con { $ref: "#/components/..." } en su archivo *.docs.js

export const components = {
  securitySchemes: {
    bearerAuth: {
      type: "http",
      scheme: "bearer",
      bearerFormat: "JWT",
      description:
        "Token obtenido en POST /api/auth/login o /api/auth/register",
    },
  },
  schemas: {
    Error: {
      type: "object",
      properties: {
        status: { type: "string", example: "error" },
        message: { type: "string", example: "Registro no encontrado" },
      },
    },
    ValidationError: {
      type: "object",
      properties: {
        status: { type: "string", example: "error" },
        message: { type: "string", example: "Datos inválidos" },
        details: {
          type: "array",
          items: {
            type: "object",
            properties: {
              field: { type: "string", example: "body.amount" },
              message: {
                type: "string",
                example: "Demasiado pequeño: se esperaba que número fuera >0",
              },
            },
          },
        },
      },
    },
    TransactionType: {
      type: "string",
      enum: ["INCOME", "EXPENSE"],
      example: "EXPENSE",
    },
  },
  parameters: {
    IdParam: {
      name: "id",
      in: "path",
      required: true,
      schema: { type: "integer", minimum: 1 },
      description: "Identificador del registro",
    },
  },
  responses: {
    BadRequest: {
      description: "Datos inválidos",
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/ValidationError" },
        },
      },
    },
    Unauthorized: {
      description: "Falta el token o es inválido",
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/Error" },
          example: {
            status: "error",
            message: "No autenticado: falta el token Bearer",
          },
        },
      },
    },
    NotFound: {
      description: "El registro no existe o no pertenece al usuario",
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/Error" },
          example: { status: "error", message: "Registro no encontrado" },
        },
      },
    },
    Conflict: {
      description: "Conflicto con datos existentes",
      content: {
        "application/json": {
          schema: { $ref: "#/components/schemas/Error" },
          example: {
            status: "error",
            message: "Ya existe un registro con esos datos",
          },
        },
      },
    },
  },
};
