// Documentación OpenAPI del módulo de autenticación (Integrante 2).

const userExample = {
  id: 1,
  name: "Ana Pérez",
  email: "ana@correo.com",
  currency: "COP",
  monthlyBudget: 2500000,
  createdAt: "2026-12-03T15:20:41.000Z",
  updatedAt: "2026-12-03T15:20:41.000Z",
};

export const authSchemas = {
  User: {
    type: "object",
    properties: {
      id: { type: "integer", example: 1 },
      name: { type: "string", example: "Ana Pérez" },
      email: { type: "string", format: "email", example: "ana@correo.com" },
      currency: { type: "string", example: "COP" },
      monthlyBudget: { type: "number", example: 2500000 },
      createdAt: { type: "string", format: "date-time" },
      updatedAt: { type: "string", format: "date-time" },
    },
  },
  AuthResponse: {
    type: "object",
    properties: {
      user: { $ref: "#/components/schemas/User" },
      token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
    },
  },
  RegisterInput: {
    type: "object",
    required: ["name", "email", "password"],
    properties: {
      name: { type: "string", minLength: 2, maxLength: 100, example: "Ana Pérez" },
      email: { type: "string", format: "email", example: "ana@correo.com" },
      password: { type: "string", minLength: 8, example: "Secreta123", description: "Mínimo 8 caracteres, con letras y números" },
      currency: { type: "string", minLength: 3, maxLength: 3, example: "COP" },
      monthlyBudget: { type: "number", minimum: 0, example: 2500000 },
    },
  },
  LoginInput: {
    type: "object",
    required: ["email", "password"],
    properties: {
      email: { type: "string", format: "email", example: "ana@correo.com" },
      password: { type: "string", example: "Secreta123" },
    },
  },
};

export const authPaths = {
  "/auth/register": {
    post: {
      tags: ["Autenticación"],
      summary: "Registrar un usuario",
      description:
        "Crea la cuenta, guarda la contraseña cifrada con bcrypt, crea categorías iniciales " +
        "(Salario, Alimentación, Transporte...) y devuelve el usuario con un **token JWT**.",
      requestBody: {
        required: true,
        content: { "application/json": { schema: { $ref: "#/components/schemas/RegisterInput" } } },
      },
      responses: {
        201: {
          description: "Usuario creado",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AuthResponse" },
              example: { user: userExample, token: "eyJhbGciOiJIUzI1NiIs..." },
            },
          },
        },
        400: { $ref: "#/components/responses/BadRequest" },
        409: { $ref: "#/components/responses/Conflict" },
      },
    },
  },
  "/auth/login": {
    post: {
      tags: ["Autenticación"],
      summary: "Iniciar sesión",
      description:
        "Valida correo y contraseña y devuelve un **token JWT**. Copie el token y péguelo en el " +
        "botón **Authorize** (arriba a la derecha) para probar las rutas protegidas.",
      requestBody: {
        required: true,
        content: { "application/json": { schema: { $ref: "#/components/schemas/LoginInput" } } },
      },
      responses: {
        200: {
          description: "Sesión iniciada",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/AuthResponse" },
              example: { user: userExample, token: "eyJhbGciOiJIUzI1NiIs..." },
            },
          },
        },
        400: { $ref: "#/components/responses/BadRequest" },
        401: {
          description: "Correo o contraseña incorrectos",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/Error" },
              example: { status: "error", message: "Correo o contraseña incorrectos" },
            },
          },
        },
      },
    },
  },
};