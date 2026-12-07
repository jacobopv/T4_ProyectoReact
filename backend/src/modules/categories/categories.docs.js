// Documentación OpenAPI del módulo de categorías (Integrante 3).

const secured = [{ bearerAuth: [] }];
const json = (ref) => ({ "application/json": { schema: { $ref: `#/components/schemas/${ref}` } } });

export const categoriesSchemas = {
  Category: {
    type: "object",
    properties: {
      id: { type: "integer", example: 3 },
      userId: { type: "integer", example: 1 },
      name: { type: "string", example: "Alimentación" },
      type: { $ref: "#/components/schemas/TransactionType" },
      color: { type: "string", example: "#ef6c00" },
      icon: { type: "string", nullable: true, example: "Restaurant" },
      transactionCount: { type: "integer", example: 12, description: "Cantidad de movimientos que usan la categoría" },
      createdAt: { type: "string", format: "date-time" },
      updatedAt: { type: "string", format: "date-time" },
    },
  },
  CategoryInput: {
    type: "object",
    required: ["name", "type"],
    properties: {
      name: { type: "string", maxLength: 60, example: "Mascotas" },
      type: { $ref: "#/components/schemas/TransactionType" },
      color: { type: "string", pattern: "^#[0-9a-fA-F]{6}$", example: "#8d6e63" },
      icon: { type: "string", nullable: true, example: "Pets", description: "Nombre de un ícono de @mui/icons-material" },
    },
  },
};

export const categoriesPaths = {
  "/categories": {
    get: {
      tags: ["Categorías"],
      summary: "Listar mis categorías",
      description: "Devuelve las categorías del usuario, ordenadas por tipo y nombre. Filtro opcional por tipo.",
      security: secured,
      parameters: [
        { name: "type", in: "query", schema: { $ref: "#/components/schemas/TransactionType" }, description: "INCOME o EXPENSE" },
      ],
      responses: {
        200: { description: "Lista de categorías", content: { "application/json": { schema: { type: "array", items: { $ref: "#/components/schemas/Category" } } } } },
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
      },
    },
    post: {
      tags: ["Categorías"],
      summary: "Crear una categoría",
      description: "Crea una categoría personalizada. No se puede repetir el mismo nombre para el mismo tipo (409).",
      security: secured,
      requestBody: { required: true, content: json("CategoryInput") },
      responses: {
        201: { description: "Categoría creada", content: json("Category") },
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        409: { $ref: "#/components/responses/Conflict" },
      },
    },
  },
  "/categories/{id}": {
    parameters: [{ $ref: "#/components/parameters/IdParam" }],
    get: {
      tags: ["Categorías"],
      summary: "Ver una categoría",
      description: "Devuelve una categoría del usuario. Si es de otro usuario responde 404.",
      security: secured,
      responses: {
        200: { description: "Categoría", content: json("Category") },
        401: { $ref: "#/components/responses/Unauthorized" },
        404: { $ref: "#/components/responses/NotFound" },
      },
    },
    put: {
      tags: ["Categorías"],
      summary: "Editar una categoría",
      description: "Reemplaza nombre, tipo, color e ícono. No se puede cambiar el tipo si ya tiene movimientos (409).",
      security: secured,
      requestBody: { required: true, content: json("CategoryInput") },
      responses: {
        200: { description: "Categoría actualizada", content: json("Category") },
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
        404: { $ref: "#/components/responses/NotFound" },
        409: { $ref: "#/components/responses/Conflict" },
      },
    },
    delete: {
      tags: ["Categorías"],
      summary: "Eliminar una categoría",
      description: "Elimina la categoría y sus presupuestos. Si tiene movimientos responde 409 (integridad referencial).",
      security: secured,
      responses: {
        204: { description: "Categoría eliminada" },
        401: { $ref: "#/components/responses/Unauthorized" },
        404: { $ref: "#/components/responses/NotFound" },
        409: { $ref: "#/components/responses/Conflict" },
      },
    },
  },
};
