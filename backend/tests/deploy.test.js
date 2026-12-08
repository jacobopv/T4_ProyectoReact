// Preparación para producción en Render (Integrante 3, commit 4).
import "./helpers/setup.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";

// Carga una copia nueva de config/env.js con otras variables de entorno
async function loadEnv(vars) {
  const saved = { ...process.env };
  Object.assign(process.env, vars);
  try {
    const url = new URL(`../src/config/env.js?caso=${Math.random()}`, import.meta.url);
    return (await import(url.href)).env;
  } finally {
    process.env = saved;
  }
}

test("FRONTEND_URL acepta varios orígenes (Vercel + local) y quita la / final", async () => {
  const env = await loadEnv({ FRONTEND_URL: "https://finanzas.vercel.app/, http://localhost:5173" });
  assert.deepEqual(env.frontendUrls, ["https://finanzas.vercel.app", "http://localhost:5173"]);
});

test("en producción la API no arranca sin JWT_SECRET", async () => {
  // "" (vacío) evita que dotenv lo complete desde un .env local
  await assert.rejects(loadEnv({ NODE_ENV: "production", JWT_SECRET: "" }), /JWT_SECRET/);
});

test("Render puede asignar el puerto con la variable PORT", async () => {
  const env = await loadEnv({ PORT: "10000" });
  assert.equal(env.port, 10000);
});

test("health check que usa Render responde 200", async () => {
  const res = await request(app).get("/api/health");
  assert.equal(res.status, 200);
  assert.equal(res.body.status, "ok");
});

test("la documentación Swagger queda publicada con la versión de producción", async () => {
  const res = await request(app).get("/api/docs.json");
  assert.equal(res.status, 200);
  assert.equal(res.body.info.version, "0.4.0");
  assert.equal(res.body.servers[0].url, "/api"); // relativa: sirve igual en localhost y en Render
});
