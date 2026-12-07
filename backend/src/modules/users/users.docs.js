// Documentación OpenAPI del módulo de usuarios / perfil (Integrante 2).

export const usersSchemas = {
  UpdateProfileInput: {
    type: "object",
    description: "Envíe solo los campos que quiere cambiar (al menos uno).",
    properties: {
      name: { type: "string", minLength: 2, maxLength: 100, example: "Ana María Pérez" },
      currency: { type: "string", minLength: 3, maxLength: 3, example: "USD" },
      monthlyBudget: { type: "number", minimum: 0, example: 3000000 },
    },
  },
  ChangePasswordInput: {
    type: "object",
    required: ["currentPassword", "newPassword"],
    properties: {
      currentPassword: { type: "string", example: "Secreta123" },
      newPassword: { type: "string", minLength: 8, example: "NuevaClave456" },
    },
  },
};

const secured = [{ bearerAuth: [] }];

export const usersPaths = {
  "/users/me": {
    get: {
      tags: ["Usuarios"],
      summary: "Ver mi perfil",
      description: "Devuelve los datos del usuario dueño del token (sin la contraseña).",
      security: secured,
      responses: {
        200: { description: "Perfil", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
        401: { $ref: "#/components/responses/Unauthorized" },
      },
    },
    patch: {
      tags: ["Usuarios"],
      summary: "Actualizar mi perfil",
      description: "Cambia el nombre, la **moneda** y/o el **presupuesto base mensual** del usuario.",
      security: secured,
      requestBody: {
        required: true,
        content: { "application/json": { schema: { $ref: "#/components/schemas/UpdateProfileInput" } } },
      },
      responses: {
        200: { description: "Perfil actualizado", content: { "application/json": { schema: { $ref: "#/components/schemas/User" } } } },
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
      },
    },
    delete: {
      tags: ["Usuarios"],
      summary: "Eliminar mi cuenta",
      description: "Elimina el usuario y, en cascada, sus categorías, transacciones y presupuestos.",
      security: secured,
      responses: {
        204: { description: "Cuenta eliminada" },
        401: { $ref: "#/components/responses/Unauthorized" },
      },
    },
  },
  "/users/me/password": {
    patch: {
      tags: ["Usuarios"],
      summary: "Cambiar mi contraseña",
      description: "Exige la contraseña actual. La nueva debe tener 8+ caracteres con letras y números.",
      security: secured,
      requestBody: {
        required: true,
        content: { "application/json": { schema: { $ref: "#/components/schemas/ChangePasswordInput" } } },
      },
      responses: {
        204: { description: "Contraseña actualizada" },
        400: { $ref: "#/components/responses/BadRequest" },
        401: { $ref: "#/components/responses/Unauthorized" },
      },
    },
  },
};
