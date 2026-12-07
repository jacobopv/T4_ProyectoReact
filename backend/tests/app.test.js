// La app completa: rutas montadas, Swagger, CORS y flujo de extremo a extremo (Integrante 1, paso 3).
import "./helpers/setup.js";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";
import { buildOpenApiSpec } from "../src/docs/openapi.js";
import { env } from "../src/config/env.js";
import { prisma, uniqueEmail } from "./helpers/db.js";

const spec = buildOpenApiSpec();
const email = uniqueEmail();

after(async () => {
  await prisma.user.deleteMany({ where: { email } });
  await prisma.$disconnect();
});

test("GET /api/health responde ok", async () => {
  const res = await request(app).get("/api/health");
  assert.equal(res.status, 200);
  assert.equal(res.body.status, "ok");
});

test("GET /api/health/db confirma la conexión a PostgreSQL", async () => {
  const res = await request(app).get("/api/health/db");
  assert.equal(res.status, 200);
  assert.equal(res.body.database, "connected");
});

test("ruta inexistente responde 404 con el formato de error", async () => {
  const res = await request(app).get("/api/no-existe");
  assert.equal(res.status, 404);
  assert.equal(res.body.status, "error");
});

test("Swagger UI se sirve en /api/docs y la especificación en /api/docs.json", async () => {
  const ui = await request(app).get("/api/docs/");
  assert.equal(ui.status, 200);
  assert.match(ui.text, /swagger-ui/i);
  const json = await request(app).get("/api/docs.json");
  assert.equal(json.status, 200);
  assert.equal(json.body.openapi, "3.0.3");
});

test("todos los endpoints CRUD están documentados", () => {
  const expected = {
    "/auth/register": ["post"],
    "/auth/login": ["post"],
    "/users/me": ["get", "patch", "delete"],
    "/users/me/password": ["patch"],
    "/categories": ["get", "post"],
    "/categories/{id}": ["get", "put", "delete"],
    "/transactions": ["get", "post"],
    "/transactions/summary": ["get"],
    "/transactions/{id}": ["get", "put", "delete"],
    "/budgets": ["get", "post"],
    "/budgets/{id}": ["get", "put", "delete"],
    "/health": ["get"],
    "/health/db": ["get"],
  };
  for (const [path, methods] of Object.entries(expected)) {
    for (const method of methods) {
      assert.ok(spec.paths[path]?.[method], `falta documentar ${method.toUpperCase()} ${path}`);
    }
  }
});

test("cada operación tiene summary, description y respuestas", () => {
  for (const [path, item] of Object.entries(spec.paths)) {
    for (const [method, op] of Object.entries(item)) {
      if (method === "parameters") continue;
      assert.ok(op.summary, `${method} ${path} sin summary`);
      assert.ok(op.description, `${method} ${path} sin description`);
      assert.ok(Object.keys(op.responses).length > 0, `${method} ${path} sin respuestas`);
    }
  }
});

test("las rutas protegidas declaran bearerAuth y documentan el 401", () => {
  for (const [path, item] of Object.entries(spec.paths)) {
    if (path.startsWith("/auth") || path.startsWith("/health")) continue;
    for (const [method, op] of Object.entries(item)) {
      if (method === "parameters") continue;
      assert.deepEqual(op.security, [{ bearerAuth: [] }], `${method} ${path} sin candado`);
      assert.ok(op.responses[401], `${method} ${path} sin 401`);
    }
  }
});

test("todas las referencias $ref apuntan a componentes que existen", () => {
  const refs = JSON.stringify(spec).match(/#\/components\/[^"]+/g);
  for (const ref of new Set(refs)) {
    const [, , group, name] = ref.split("/");
    assert.ok(spec.components[group]?.[name], `no existe ${ref}`);
  }
});

test("CORS permite el frontend configurado y bloquea otros orígenes", async () => {
  const origin = env.frontendUrls[0];
  const ok = await request(app).options("/api/categories").set("Origin", origin).set("Access-Control-Request-Method", "GET");
  assert.equal(ok.headers["access-control-allow-origin"], origin);
  const bad = await request(app).options("/api/categories").set("Origin", "http://sitio-malicioso.example").set("Access-Control-Request-Method", "GET");
  assert.equal(bad.headers["access-control-allow-origin"], undefined);
});

test("flujo completo: registro → login → categoría → movimiento → presupuesto → resumen", async () => {
  const reg = await request(app).post("/api/auth/register").send({ name: "Flujo Completo", email, password: "Secreta123" });
  assert.equal(reg.status, 201);

  const login = await request(app).post("/api/auth/login").send({ email, password: "Secreta123" });
  assert.equal(login.status, 200);
  const auth = { Authorization: `Bearer ${login.body.token}` };

  const cats = await request(app).get("/api/categories?type=EXPENSE").set(auth);
  assert.ok(cats.body.length > 0, "el registro crea categorías iniciales");

  const cat = await request(app).post("/api/categories").set(auth).send({ name: "Gimnasio", type: "EXPENSE" });
  assert.equal(cat.status, 201);

  const tx = await request(app).post("/api/transactions").set(auth).send({ categoryId: cat.body.id, amount: 120000, date: "2026-12-03" });
  assert.equal(tx.status, 201);

  const budget = await request(app).post("/api/budgets").set(auth).send({ categoryId: cat.body.id, year: 2026, month: 12, amount: 100000 });
  assert.equal(budget.status, 201);
  assert.equal(budget.body.status, "EXCEEDED");

  const summary = await request(app).get("/api/transactions/summary?year=2026&month=12").set(auth);
  assert.equal(summary.body.expense, 120000);

  const me = await request(app).get("/api/users/me").set(auth);
  assert.equal(me.body.email, email);
});
