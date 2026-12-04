import { Router } from "express";
import { prisma } from "../config/db.js";

const router = Router();

// GET /api/health -> comprueba que el servidor está vivo
router.get("/", (req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// GET /api/health/db -> comprueba que PostgreSQL responde
router.get("/db", async (req, res) => {
  const [{ now }] = await prisma.$queryRaw`SELECT NOW() AS now`;
  res.json({ status: "ok", database: "connected", serverTime: now });
});

export default router;
