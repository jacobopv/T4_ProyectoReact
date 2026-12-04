// Pruebas de la base compartida: JWT, validación, autenticación y manejo de errores (Integrante 1).
import "./helpers/setup.js";
import { test, after } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import request from "supertest";
import { z } from "zod";
import { signToken, verifyToken } from "../src/utils/jwt.js";
import {
  toDateString,
  parseDate,
  monthRange,
  toNumber,
} from "../src/utils/format.js";
import { validate } from "../src/middlewares/validate.js";
import { requireAuth } from "../src/middlewares/auth.js";
import { errorHandler } from "../src/middlewares/errorHandler.js";
import { AppError } from "../src/utils/AppError.js";
import { prisma, createTestUser, deleteTestUsers } from "./helpers/db.js";

const created = [];
after(async () => {
  await deleteTestUsers(...created);
  await prisma.$disconnect();
});

const appWith = (...handlers) => {
  const app = express();
  app.use(express.json());
  app.post("/t", ...handlers, (req, res) =>
    res.json({ validated: req.validated ?? null, user: req.user ?? null }),
  );
  app.use(errorHandler);
  return app;
};

test("signToken / verifyToken guardan el id en sub", () => {
  const payload = verifyToken(signToken(42));
  assert.equal(payload.sub, "42");
  assert.ok(payload.exp > payload.iat);
});

test("verifyToken rechaza un token alterado", () => {
  assert.throws(() => verifyToken(signToken(1) + "x"));
});

test("utilidades de formato de fechas y números", () => {
  assert.equal(toDateString(parseDate("2026-12-03")), "2026-12-03");
  const { start, end } = monthRange(2026, 12);
  assert.equal(start.toISOString(), "2026-12-01T00:00:00.000Z");
  assert.equal(end.toISOString(), "2027-01-01T00:00:00.000Z");
  assert.equal(toNumber("1500.50"), 1500.5);
  assert.equal(toNumber(null), null);
});

test("validate devuelve 400 con detalles por campo", async () => {
  const app = appWith(
    validate({ body: z.object({ amount: z.number().positive() }) }),
  );
  const res = await request(app).post("/t").send({ amount: -5 });
  assert.equal(res.status, 400);
  assert.equal(res.body.message, "Datos inválidos");
  assert.equal(res.body.details[0].field, "body.amount");
});

test("validate deja los datos convertidos en req.validated", async () => {
  const app = appWith(validate({ body: z.object({ n: z.coerce.number() }) }));
  const res = await request(app).post("/t").send({ n: "7" });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.validated.body, { n: 7 });
});

test("JSON mal formado responde 400", async () => {
  const res = await request(appWith())
    .post("/t")
    .set("Content-Type", "application/json")
    .send("{malo");
  assert.equal(res.status, 400);
});

test("AppError conserva su código", async () => {
  const app = appWith((req, res, next) => next(new AppError("No existe", 404)));
  const res = await request(app).post("/t");
  assert.equal(res.status, 404);
  assert.deepEqual(res.body, { status: "error", message: "No existe" });
});

test("requireAuth: sin token responde 401", async () => {
  const res = await request(appWith(requireAuth)).post("/t");
  assert.equal(res.status, 401);
});

test("requireAuth: token inválido responde 401", async () => {
  const res = await request(appWith(requireAuth))
    .post("/t")
    .set("Authorization", "Bearer abc.def.ghi");
  assert.equal(res.status, 401);
  assert.equal(res.body.message, "Token inválido");
});

test("requireAuth: token de un usuario inexistente responde 401", async () => {
  const res = await request(appWith(requireAuth))
    .post("/t")
    .set("Authorization", `Bearer ${signToken(999999999)}`);
  assert.equal(res.status, 401);
});

test("requireAuth: token válido deja el usuario en req.user", async () => {
  const { user, auth } = await createTestUser();
  created.push(user);
  const res = await request(appWith(requireAuth)).post("/t").set(auth);
  assert.equal(res.status, 200);
  assert.equal(res.body.user.id, user.id);
});

test("la base de datos tiene las 4 tablas del modelo", async () => {
  const rows = await prisma.$queryRaw`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name IN ('users', 'categories', 'transactions', 'budgets')`;
  assert.equal(rows.length, 4);
});
